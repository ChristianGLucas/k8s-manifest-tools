import { Manifest, ValidateManifestResult, DocumentIssue } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, isPlainObject, asString, getIn, errorMessage, BoundsError } from './lib';

/**
 * Validate a manifest's basic structural requirements: every document must
 * parse as YAML, be a mapping (not a bare scalar/array), and set a
 * non-empty apiVersion, kind, and metadata.name. `valid` is true only when
 * `violations` is empty; each violation carries the 0-based document_index
 * it applies to, so a caller can point a user straight at the broken
 * document in a large multi-resource manifest. This checks STRUCTURE only
 * — it is not a Kubernetes API schema/OpenAPI validator and does not check
 * whether a kind's spec fields are well-formed for that kind.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function validateManifest(ax: AxiomContext, input: Manifest): ValidateManifestResult {
  const out = new ValidateManifestResult();
  try {
    const docs = parseManifest(input.getYaml());
    const violations: DocumentIssue[] = [];
    const violate = (index: number, message: string) => {
      const v = new DocumentIssue();
      v.setDocumentIndex(index);
      v.setMessage(message);
      violations.push(v);
    };
    for (const d of docs) {
      if (d.parseError !== null) {
        // d.parseError already carries a "YAML parse error: " prefix (set in
        // lib.ts's parseOneDocument) — do not prefix it again here.
        violate(d.index, d.parseError);
        continue;
      }
      if (!isPlainObject(d.data)) {
        violate(d.index, 'document is not a YAML mapping (expected an object with apiVersion/kind/metadata)');
        continue;
      }
      if (asString(d.data.apiVersion) === '') {
        violate(d.index, 'missing or empty apiVersion');
      }
      if (asString(d.data.kind) === '') {
        violate(d.index, 'missing or empty kind');
      }
      if (asString(getIn(d.data, ['metadata', 'name'])) === '') {
        violate(d.index, 'missing or empty metadata.name');
      }
    }
    out.setValid(violations.length === 0);
    out.setViolationsList(violations);
    out.setDocumentCount(docs.length);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'validating manifest'));
    return out;
  }
}
