import { ResourceFilterRequest, ExtractAnnotationsResult, ResourceAnnotations, KeyValue, DocumentIssue, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { parseManifest, toRefFields, looksLikeResource, mapToSortedKVs, getMetaMap, isPlainObject, errorMessage, BoundsError } from './lib';

/**
 * Extract annotations from a manifest's resources. With `kind`/`name`
 * empty, returns EVERY resource's annotations (one entry per resource,
 * even when it has none). With `kind` + `name` set (optionally +
 * `namespace` to disambiguate), returns only that resource's annotations —
 * the single-resource form of the same extraction. See ExtractLabels for
 * the label-map counterpart.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractAnnotations(ax: AxiomContext, input: ResourceFilterRequest): ExtractAnnotationsResult {
  const out = new ExtractAnnotationsResult();
  const filterKind = input.getKind();
  const filterName = input.getName();
  const filterNamespace = input.getNamespace();
  try {
    const docs = parseManifest(input.getYaml());
    const resources: ResourceAnnotations[] = [];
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
      if (filterKind !== '' && ref.kind !== filterKind) continue;
      if (filterName !== '' && ref.name !== filterName) continue;
      if (filterNamespace !== '' && ref.namespace !== filterNamespace) continue;

      const r = new ResourceRef();
      r.setApiVersion(ref.apiVersion);
      r.setKind(ref.kind);
      r.setName(ref.name);
      r.setNamespace(ref.namespace);

      const entry = new ResourceAnnotations();
      entry.setResource(r);
      const annotationsMap = isPlainObject(d.data) ? getMetaMap(d.data, 'annotations') : undefined;
      entry.setAnnotationsList(
        mapToSortedKVs(annotationsMap).map((kv) => {
          const m = new KeyValue();
          m.setKey(kv.key);
          m.setValue(kv.value);
          return m;
        }),
      );
      resources.push(entry);
    }
    out.setResourcesList(resources);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting annotations'));
    return out;
  }
}
