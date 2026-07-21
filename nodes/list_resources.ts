import { Manifest, ListResourcesResult, ResourceRef, DocumentIssue } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, errorMessage, BoundsError } from './lib';

/**
 * List every resource in a Kubernetes manifest as a flat, structured array
 * of its apiVersion, kind, name, and namespace (in document order). A
 * document that fails to parse, or parses but is not Kubernetes-shaped, is
 * omitted from resources and reported instead as a DocumentIssue carrying
 * its 0-based document index — the manifest as a whole never fails for one
 * bad document.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function listResources(ax: AxiomContext, input: Manifest): ListResourcesResult {
  const out = new ListResourcesResult();
  try {
    const docs = parseManifest(input.getYaml());
    const resources: ResourceRef[] = [];
    const issues: DocumentIssue[] = [];
    for (const d of docs) {
      if (d.parseError !== null) {
        const issue = new DocumentIssue();
        issue.setDocumentIndex(d.index);
        issue.setMessage(d.parseError);
        issues.push(issue);
        continue;
      }
      if (!looksLikeResource(d.data)) {
        const issue = new DocumentIssue();
        issue.setDocumentIndex(d.index);
        issue.setMessage('document parsed but is not a Kubernetes-shaped resource (missing or empty kind)');
        issues.push(issue);
        continue;
      }
      const ref = toRefFields(d.data);
      const r = new ResourceRef();
      r.setApiVersion(ref.apiVersion);
      r.setKind(ref.kind);
      r.setName(ref.name);
      r.setNamespace(ref.namespace);
      resources.push(r);
    }
    out.setResourcesList(resources);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'listing resources'));
    return out;
  }
}
