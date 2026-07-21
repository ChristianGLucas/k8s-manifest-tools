import { ResourceFilterRequest, GetResourceResult, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, errorMessage, BoundsError } from './lib';

/**
 * Find one resource in a manifest by kind + name (+ optional namespace) and
 * return its raw YAML document text plus its resolved coordinates. `kind`
 * and `name` are required; `namespace` disambiguates when more than one
 * resource shares a kind+name across namespaces — if omitted and more than
 * one match exists, the FIRST match in document order is returned with
 * `ambiguous` set to true rather than guessing silently.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function getResource(ax: AxiomContext, input: ResourceFilterRequest): GetResourceResult {
  const out = new GetResourceResult();
  const kind = input.getKind();
  const name = input.getName();
  const namespace = input.getNamespace();
  if (kind === '' || name === '') {
    out.setError('kind and name are required');
    return out;
  }
  try {
    const docs = parseManifest(input.getYaml());
    let matchCount = 0;
    for (const d of docs) {
      if (d.parseError !== null || !looksLikeResource(d.data)) continue;
      const ref = toRefFields(d.data);
      if (ref.kind !== kind || ref.name !== name) continue;
      if (namespace !== '' && ref.namespace !== namespace) continue;
      matchCount++;
      if (matchCount === 1) {
        out.setFound(true);
        out.setYaml(d.raw);
        const r = new ResourceRef();
        r.setApiVersion(ref.apiVersion);
        r.setKind(ref.kind);
        r.setName(ref.name);
        r.setNamespace(ref.namespace);
        out.setResource(r);
      }
    }
    out.setAmbiguous(matchCount > 1);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'getting resource'));
    return out;
  }
}
