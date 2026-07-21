import { Manifest, SplitManifestResult, ManifestDocument, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, errorMessage, BoundsError } from './lib';

/**
 * Split a multi-document Kubernetes manifest (YAML documents separated by
 * `---`) into its individual documents. Each document is returned with its
 * own raw YAML text, a 0-based index, and — when it parsed as a genuine
 * Kubernetes-shaped resource (a mapping with a non-empty `kind`) — its
 * apiVersion/kind/name/namespace. A document that fails to parse, or parses
 * to something that isn't Kubernetes-shaped (e.g. a bare scalar), still
 * comes back with parsed=false and parse_error set, rather than aborting
 * the whole split — only a whole-manifest failure (oversized input, too
 * many documents) sets the top-level error.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function splitManifest(ax: AxiomContext, input: Manifest): SplitManifestResult {
  const out = new SplitManifestResult();
  try {
    const docs = parseManifest(input.getYaml());
    out.setDocumentsList(
      docs.map((d) => {
        const m = new ManifestDocument();
        m.setIndex(d.index);
        m.setYaml(d.raw);
        if (d.parseError !== null) {
          m.setParsed(false);
          m.setParseError(d.parseError);
        } else if (!looksLikeResource(d.data)) {
          m.setParsed(false);
          m.setParseError('document parsed but is not a Kubernetes-shaped resource (missing or empty kind)');
        } else {
          m.setParsed(true);
          const ref = toRefFields(d.data);
          const r = new ResourceRef();
          r.setApiVersion(ref.apiVersion);
          r.setKind(ref.kind);
          r.setName(ref.name);
          r.setNamespace(ref.namespace);
          m.setResource(r);
        }
        return m;
      }),
    );
    return out;
  } catch (e) {
    if (e instanceof BoundsError) {
      out.setError(e.message);
    } else {
      out.setError(errorMessage(e, 'splitting manifest'));
    }
    return out;
  }
}
