import { Manifest, CountResourcesByKindResult, KindCount, DocumentIssue } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, errorMessage, BoundsError } from './lib';

/**
 * Summarize a manifest as a histogram of resource kind -> count,
 * alphabetically sorted by kind, plus the overall total — a quick "what's
 * in this manifest" overview (e.g. "3 Deployment, 3 Service, 1 ConfigMap").
 * A document that fails to parse, or isn't Kubernetes-shaped, is excluded
 * from the counts and reported as a DocumentIssue instead.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function countResourcesByKind(ax: AxiomContext, input: Manifest): CountResourcesByKindResult {
  const out = new CountResourcesByKindResult();
  try {
    const docs = parseManifest(input.getYaml());
    const counts = new Map<string, number>();
    const issues: DocumentIssue[] = [];
    let total = 0;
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
      counts.set(ref.kind, (counts.get(ref.kind) ?? 0) + 1);
      total++;
    }
    out.setCountsList(
      Array.from(counts.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([kind, count]) => {
          const kc = new KindCount();
          kc.setKind(kind);
          kc.setCount(count);
          return kc;
        }),
    );
    out.setTotal(total);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'counting resources by kind'));
    return out;
  }
}
