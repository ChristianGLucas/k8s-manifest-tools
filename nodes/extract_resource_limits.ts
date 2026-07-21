import { Manifest, ExtractResourceLimitsResult, ContainerResources, DocumentIssue, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import {
  parseManifest,
  toRefFields,
  looksLikeResource,
  getPodSpec,
  listContainers,
  isPlainObject,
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

/**
 * Extract every container's compute resources.requests/limits (cpu +
 * memory) across a manifest. Quantities are returned exactly as written in
 * the manifest (e.g. "500m", "128Mi", "2") rather than parsed/normalized —
 * interpreting the Kubernetes quantity suffix grammar is a well-defined
 * problem in its own right that this package deliberately does not take
 * on. A container with no resources block, or only some of the four
 * fields set, comes back with the missing ones as empty strings — not an
 * error, since omitting requests/limits is valid and common.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractResourceLimits(ax: AxiomContext, input: Manifest): ExtractResourceLimitsResult {
  const out = new ExtractResourceLimitsResult();
  try {
    const docs = parseManifest(input.getYaml());
    const containers: ContainerResources[] = [];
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

      for (const entry of listContainers(podSpec)) {
        const resources = entry.container.resources;
        const requests = isPlainObject(resources) && isPlainObject(resources.requests) ? resources.requests : undefined;
        const limits = isPlainObject(resources) && isPlainObject(resources.limits) ? resources.limits : undefined;
        const cr = new ContainerResources();
        cr.setResource(refMessage(ref));
        cr.setContainerName(entry.name);
        cr.setInitContainer(entry.initContainer);
        cr.setCpuRequest(requests ? asString(requests.cpu) : '');
        cr.setMemoryRequest(requests ? asString(requests.memory) : '');
        cr.setCpuLimit(limits ? asString(limits.cpu) : '');
        cr.setMemoryLimit(limits ? asString(limits.memory) : '');
        containers.push(cr);
      }
    }
    out.setContainersList(containers);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting resource limits'));
    return out;
  }
}
