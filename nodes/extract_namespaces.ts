import { Manifest, ExtractNamespacesResult, DocumentIssue } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, errorMessage, BoundsError } from './lib';

/**
 * Extract every distinct, non-empty `metadata.namespace` used anywhere in a
 * manifest — alphabetically sorted for a deterministic, document-order-
 * independent result. A resource with no namespace set (cluster-scoped, or
 * intended for the caller's default namespace) contributes nothing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractNamespaces(ax: AxiomContext, input: Manifest): ExtractNamespacesResult {
  const out = new ExtractNamespacesResult();
  try {
    const docs = parseManifest(input.getYaml());
    const namespaces = new Set<string>();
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
      if (ref.namespace !== '') namespaces.add(ref.namespace);
    }
    out.setNamespacesList(Array.from(namespaces).sort());
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting namespaces'));
    return out;
  }
}
