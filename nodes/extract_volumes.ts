import {
  Manifest,
  ExtractVolumesResult,
  VolumeInfo,
  VolumeMountInfo,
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

/** A short, human-readable reference for a volume source, per volume_type.
 * Returns '' for source shapes with no single natural identifier. */
function describeSource(volumeType: string, source: Record<string, unknown>): string {
  switch (volumeType) {
    case 'configMap':
      return asString(source.name);
    case 'secret':
      return asString(source.secretName);
    case 'persistentVolumeClaim':
      return asString(source.claimName);
    case 'hostPath':
      return asString(source.path);
    case 'csi':
      return asString(source.driver);
    case 'nfs': {
      const server = asString(source.server);
      const path = asString(source.path);
      return server || path ? `${server}:${path}` : '';
    }
    case 'awsElasticBlockStore':
      return asString(source.volumeID);
    case 'gcePersistentDisk':
      return asString(source.pdName);
    default:
      return '';
  }
}

/**
 * Extract every volume declared on a manifest's Pod-spec-bearing resources
 * (spec[.template].spec.volumes[]) AND every container's mount of one
 * (containers/initContainers[].volumeMounts[]) — the two halves of "where
 * does this pod's storage/config come from and how is it wired into each
 * container". volume_type is the volume source's own single distinguishing
 * key (configMap, secret, emptyDir, persistentVolumeClaim, hostPath,
 * projected, downwardAPI, nfs, csi, ...); source_ref is a short reference
 * for the common named sources (a ConfigMap/Secret/PVC name, a hostPath
 * path) and empty for sources with no single natural identifier.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractVolumes(ax: AxiomContext, input: Manifest): ExtractVolumesResult {
  const out = new ExtractVolumesResult();
  try {
    const docs = parseManifest(input.getYaml());
    const volumes: VolumeInfo[] = [];
    const volumeMounts: VolumeMountInfo[] = [];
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
      const podSpec = getPodSpec(d.data);
      if (!podSpec) continue;
      const ref = toRefFields(d.data);

      for (const v of asArray(podSpec.volumes)) {
        if (!isPlainObject(v)) continue;
        const name = asString(v.name);
        const typeKey = Object.keys(v).find((k) => k !== 'name');
        const volumeType = typeKey ?? '';
        const source = typeKey && isPlainObject(v[typeKey]) ? (v[typeKey] as Record<string, unknown>) : {};
        const vi = new VolumeInfo();
        vi.setResource(refMessage(ref));
        vi.setName(name);
        vi.setVolumeType(volumeType);
        vi.setSourceRef(describeSource(volumeType, source));
        volumes.push(vi);
      }

      for (const entry of listContainers(podSpec)) {
        for (const vm of asArray(entry.container.volumeMounts)) {
          if (!isPlainObject(vm)) continue;
          const mi = new VolumeMountInfo();
          mi.setResource(refMessage(ref));
          mi.setContainerName(entry.name);
          mi.setInitContainer(entry.initContainer);
          mi.setVolumeName(asString(vm.name));
          mi.setMountPath(asString(vm.mountPath));
          mi.setReadOnly(vm.readOnly === true);
          mi.setSubPath(asString(vm.subPath));
          volumeMounts.push(mi);
        }
      }
    }
    out.setVolumesList(volumes);
    out.setVolumeMountsList(volumeMounts);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting volumes'));
    return out;
  }
}
