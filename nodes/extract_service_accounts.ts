import { Manifest, ExtractServiceAccountsResult, ServiceAccountRef, DocumentIssue, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, getPodSpec, asString, errorMessage, BoundsError } from './lib';

function refMessage(ref: ReturnType<typeof toRefFields>): ResourceRef {
  const r = new ResourceRef();
  r.setApiVersion(ref.apiVersion);
  r.setKind(ref.kind);
  r.setName(ref.name);
  r.setNamespace(ref.namespace);
  return r;
}

/**
 * Extract the ServiceAccount referenced by each Pod-spec-bearing resource
 * in a manifest — spec[.template].spec.serviceAccountName (falling back to
 * the deprecated serviceAccount alias when serviceAccountName is unset),
 * plus automountServiceAccountToken when the manifest sets it explicitly.
 * A resource with neither field set is still reported (empty
 * service_account_name — Kubernetes then applies the namespace's "default"
 * ServiceAccount), so a caller can tell "explicitly unset" from "not a
 * workload" by whether an entry appears at all.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractServiceAccounts(ax: AxiomContext, input: Manifest): ExtractServiceAccountsResult {
  const out = new ExtractServiceAccountsResult();
  try {
    const docs = parseManifest(input.getYaml());
    const refs: ServiceAccountRef[] = [];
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

      const saRef = new ServiceAccountRef();
      saRef.setResource(refMessage(ref));
      const name = asString(podSpec.serviceAccountName) || asString(podSpec.serviceAccount);
      saRef.setServiceAccountName(name);
      const automountSpecified = podSpec.automountServiceAccountToken !== undefined && podSpec.automountServiceAccountToken !== null;
      saRef.setAutomountSpecified(automountSpecified);
      saRef.setAutomountServiceAccountToken(automountSpecified ? podSpec.automountServiceAccountToken === true : false);
      refs.push(saRef);
    }
    out.setRefsList(refs);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting service accounts'));
    return out;
  }
}
