import {
  Manifest,
  ExtractSelectorsResult,
  ResourceSelector,
  KeyValue,
  MatchExpression,
  DocumentIssue,
  ResourceRef,
} from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import {
  parseManifest,
  toRefFields,
  looksLikeResource,
  mapToSortedKVs,
  isPlainObject,
  asArray,
  asString,
  getIn,
  SELECTOR_PATHS,
  errorMessage,
  BoundsError,
} from './lib';

/**
 * Extract every label selector declared on a manifest's resources —
 * Service.spec.selector (a plain map, matchLabels only), and the full
 * LabelSelector form (matchLabels + matchExpressions) on
 * Deployment/StatefulSet/DaemonSet/ReplicaSet/Job's spec.selector,
 * NetworkPolicy's spec.podSelector, and
 * PodDisruptionBudget/PersistentVolumeClaim's spec.selector. A resource
 * kind with no known selector location, or one that doesn't set its
 * selector field, contributes nothing (not an error).
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractSelectors(ax: AxiomContext, input: Manifest): ExtractSelectorsResult {
  const out = new ExtractSelectorsResult();
  try {
    const docs = parseManifest(input.getYaml());
    const selectors: ResourceSelector[] = [];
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
      const spot = SELECTOR_PATHS.find((s) => s.kinds.has(ref.kind));
      if (!spot) continue;
      const selectorValue = getIn(d.data, spot.path);
      if (selectorValue === undefined) continue;

      const r = new ResourceRef();
      r.setApiVersion(ref.apiVersion);
      r.setKind(ref.kind);
      r.setName(ref.name);
      r.setNamespace(ref.namespace);

      const entry = new ResourceSelector();
      entry.setResource(r);
      entry.setSelectorPath(spot.pathStr);

      const matchLabelsSource = spot.expressive
        ? isPlainObject(selectorValue)
          ? selectorValue.matchLabels
          : undefined
        : selectorValue;
      entry.setMatchLabelsList(
        mapToSortedKVs(matchLabelsSource).map((kv) => {
          const m = new KeyValue();
          m.setKey(kv.key);
          m.setValue(kv.value);
          return m;
        }),
      );

      if (spot.expressive && isPlainObject(selectorValue)) {
        const exprs = asArray(selectorValue.matchExpressions)
          .filter(isPlainObject)
          .map((e) => {
            const m = new MatchExpression();
            m.setKey(asString(e.key));
            m.setOperator(asString(e.operator));
            m.setValuesList(asArray(e.values).map(asString));
            return m;
          });
        entry.setMatchExpressionsList(exprs);
      }

      selectors.push(entry);
    }
    out.setSelectorsList(selectors);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting selectors'));
    return out;
  }
}
