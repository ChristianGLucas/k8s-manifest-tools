import { ResourceFilterRequest, DetectWorkloadKindResult, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, isPlainObject, WORKLOAD_KINDS, errorMessage, BoundsError } from './lib';

/** Kinds whose spec carries a meaningful replica COUNT (Deployment/
 * StatefulSet/ReplicaSet). DaemonSet runs one pod per matching node (no
 * replica count); Job/CronJob use completions/parallelism, a different
 * concept; Pod is always exactly one. */
const REPLICA_BEARING_KINDS = new Set(['Deployment', 'StatefulSet', 'ReplicaSet']);

/**
 * Detect whether a manifest's targeted resource (by kind + name, optionally
 * + namespace to disambiguate) is a Kubernetes WORKLOAD kind (Pod,
 * Deployment, StatefulSet, DaemonSet, Job, CronJob, ReplicaSet) as opposed
 * to a non-workload resource (Service, ConfigMap, Secret, Ingress, ...).
 * For a replica-bearing workload (Deployment/StatefulSet/ReplicaSet) also
 * reports spec.replicas when the manifest sets it.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function detectWorkloadKind(ax: AxiomContext, input: ResourceFilterRequest): DetectWorkloadKindResult {
  const out = new DetectWorkloadKindResult();
  const kind = input.getKind();
  const name = input.getName();
  const namespace = input.getNamespace();
  if (kind === '' || name === '') {
    out.setError('kind and name are required');
    return out;
  }
  try {
    const docs = parseManifest(input.getYaml());
    for (const d of docs) {
      if (d.parseError !== null || !looksLikeResource(d.data)) continue;
      const ref = toRefFields(d.data);
      if (ref.kind !== kind || ref.name !== name) continue;
      if (namespace !== '' && ref.namespace !== namespace) continue;

      out.setFound(true);
      const r = new ResourceRef();
      r.setApiVersion(ref.apiVersion);
      r.setKind(ref.kind);
      r.setName(ref.name);
      r.setNamespace(ref.namespace);
      out.setResource(r);

      const isWorkload = WORKLOAD_KINDS.has(ref.kind);
      out.setIsWorkload(isWorkload);
      out.setWorkloadCategory(isWorkload ? ref.kind : '');

      if (REPLICA_BEARING_KINDS.has(ref.kind)) {
        const spec = isPlainObject(d.data) ? (d.data as Record<string, unknown>).spec : undefined;
        const replicas = isPlainObject(spec) ? spec.replicas : undefined;
        const specified = typeof replicas === 'number' && Number.isFinite(replicas);
        out.setReplicasSpecified(specified);
        out.setReplicas(specified ? Math.trunc(replicas as number) : 0);
      }
      return out;
    }
    return out; // found stays false
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'detecting workload kind'));
    return out;
  }
}
