import {
  Manifest,
  ExtractPortsResult,
  ContainerPortInfo,
  ServicePortInfo,
  DocumentIssue,
  ResourceRef,
} from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import {
  parseManifest,
  toRefFields,
  looksLikeResource,
  getPodSpec,
  listContainers,
  isPlainObject,
  asArray,
  asString,
  errorMessage,
  BoundsError,
} from './lib';

function refMessage(ref: ReturnType<typeof toRefFields>): ResourceRef {
  const r = new ResourceRef();
  r.setApiVersion(ref.apiVersion);
  r.setKind(ref.kind);
  r.setName(ref.name);
  r.setNamespace(ref.namespace);
  return r;
}

function toInt(v: unknown): number {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === 'string' && /^-?\d+$/.test(v)) return parseInt(v, 10);
  return 0;
}

/**
 * Extract every declared port across a manifest: container ports (each
 * Pod-spec-bearing resource's container.ports[], name + containerPort +
 * optional hostPort + protocol, default protocol "TCP" per the Kubernetes
 * API default) AND Service ports (Service.spec.ports[], name + port +
 * targetPort — kept as text since it may be a container port NUMBER or a
 * named port — + optional nodePort + protocol). One call covers both the
 * workload side and the Service side of "what does this manifest expose".
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractPorts(ax: AxiomContext, input: Manifest): ExtractPortsResult {
  const out = new ExtractPortsResult();
  try {
    const docs = parseManifest(input.getYaml());
    const containerPorts: ContainerPortInfo[] = [];
    const servicePorts: ServicePortInfo[] = [];
    const issues: DocumentIssue[] = [];
    for (const d of docs) {
      if (d.parseError !== null) {
        const issue = new DocumentIssue();
        issue.setDocumentIndex(d.index);
        issue.setMessage(d.parseError);
        issues.push(issue);
        continue;
      }
      if (!looksLikeResource(d.data)) continue;
      const ref = toRefFields(d.data);

      const podSpec = getPodSpec(d.data);
      if (podSpec) {
        for (const entry of listContainers(podSpec)) {
          for (const p of asArray(entry.container.ports)) {
            if (!isPlainObject(p)) continue;
            const cp = new ContainerPortInfo();
            cp.setResource(refMessage(ref));
            cp.setContainerName(entry.name);
            cp.setPortName(asString(p.name));
            cp.setContainerPort(toInt(p.containerPort));
            const hostPortSpecified = p.hostPort !== undefined && p.hostPort !== null;
            cp.setHostPort(hostPortSpecified ? toInt(p.hostPort) : 0);
            cp.setHostPortSpecified(hostPortSpecified);
            cp.setProtocol(asString(p.protocol) || 'TCP');
            containerPorts.push(cp);
          }
        }
      }

      if (ref.kind === 'Service') {
        const spec = (d.data as Record<string, unknown>).spec;
        if (isPlainObject(spec)) {
          for (const p of asArray(spec.ports)) {
            if (!isPlainObject(p)) continue;
            const sp = new ServicePortInfo();
            sp.setResource(refMessage(ref));
            sp.setPortName(asString(p.name));
            sp.setPort(toInt(p.port));
            sp.setTargetPort(asString(p.targetPort));
            const nodePortSpecified = p.nodePort !== undefined && p.nodePort !== null;
            sp.setNodePort(nodePortSpecified ? toInt(p.nodePort) : 0);
            sp.setNodePortSpecified(nodePortSpecified);
            sp.setProtocol(asString(p.protocol) || 'TCP');
            servicePorts.push(sp);
          }
        }
      }
    }
    out.setContainerPortsList(containerPorts);
    out.setServicePortsList(servicePorts);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting ports'));
    return out;
  }
}
