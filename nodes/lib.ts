// Shared bounds, SAFE YAML parsing, and Kubernetes-semantic extraction
// helpers for the k8s-manifest-tools nodes. Not a node and not a test file,
// so it is neither registered nor collected by jest.
//
// The parse layer is entirely owned by js-yaml (js-yaml.github.io) — nothing
// here reimplements YAML parsing. What lives here is: (a) input-size and
// document-count bounds enforced BEFORE js-yaml ever sees the input, (b) a
// safe multi-document split + per-document parse that survives a malformed
// document without aborting the whole manifest, and (c) the Kubernetes
// API-object knowledge (which field, at which path, on which kind, means
// "container image" / "env var" / "volume mount" / etc.) — that knowledge is
// this package's actual value-add, not something any generic YAML library
// provides.
//
// SAFETY: js-yaml v5's `load`/`loadAll` use CORE_SCHEMA by default, which
// resolves only plain YAML scalars/sequences/mappings (strings, numbers,
// bools, null, arrays, objects) — there is no `!!js/function`, `!!js/regexp`,
// or any other tag capable of constructing an arbitrary JS object or
// executing code. That capability does not exist anywhere in js-yaml's
// codebase (it was fully removed, not merely opt-in, since v4) unless a
// caller explicitly installs the separate `js-yaml-js-types` package, which
// this package does not depend on. We additionally pass explicit `maxDepth`
// and `maxAliases` bounds on every parse call as defense-in-depth against
// deeply-nested or alias-amplified input, on top of this module's own
// byte-size and document-count ceilings.

import * as yaml from 'js-yaml';

/** Ceiling for a whole manifest's raw text (Manifest.yaml /
 * ResourceFilterRequest.yaml). 3 MB — comfortably under the ~4 MiB Axiom
 * transport cap even after this text is echoed back in an output field
 * (e.g. GetResource's yaml), and far beyond any real Kubernetes manifest
 * (a very large Helm-rendered bundle is typically well under 1 MB). */
export const MAX_YAML_BYTES = 3_000_000;

/** Ceiling on the number of `---`-separated documents a manifest may
 * contain. Bounds per-document work (each document is independently
 * parsed and walked) even when the whole manifest is comfortably under
 * MAX_YAML_BYTES — a manifest of many tiny documents is a distinct cost
 * axis from raw byte size. 500 is well beyond any real GitOps bundle
 * (a full application-of-apps manifest set is typically tens to low
 * hundreds of documents). */
export const MAX_DOCUMENTS = 500;

/** js-yaml's own collection-nesting-depth bound (does not count aliases).
 * Kubernetes objects rarely nest more than ~10-15 levels; 100 is generous
 * headroom while still bounding pathological input. */
export const MAX_YAML_DEPTH = 100;

/** js-yaml's own per-document alias-node ceiling — bounds "billion laughs"-
 * style alias amplification. Real Kubernetes manifests essentially never
 * use YAML anchors/aliases at all; 200 is generous headroom for the rare
 * legitimate use (e.g. a shared env-var block anchor) while bounding
 * pathological expansion. */
export const MAX_YAML_ALIASES = 200;

export class BoundsError extends Error {}

/** Rejects oversized input (by UTF-8 byte length, not JS string length). */
export function checkBytes(value: string, field: string, max: number): void {
  if (Buffer.byteLength(value, 'utf8') > max) {
    throw new BoundsError(`${field} exceeds ${max} bytes`);
  }
}

/** Turns a caught value into a stable error message. */
export function errorMessage(e: unknown, context: string): string {
  if (e instanceof Error) {
    return `${context}: ${e.message}`;
  }
  return `${context}: ${String(e)}`;
}

// ---------------------------------------------------------------------------
// Safe multi-document split + parse
// ---------------------------------------------------------------------------

/** Matches a line containing ONLY a YAML document-start marker (`---`),
 * optionally followed by trailing whitespace — i.e. the marker at column 0.
 * Per the YAML spec, block-scalar and multi-line plain-scalar CONTENT must
 * always be indented relative to its key, so a genuine document separator
 * (which is required to start at column 0) can never be confused with
 * in-content text as long as that text is valid YAML. This is the same
 * boundary rule kubectl's own multi-document YAML reader relies on. */
const DOC_SEPARATOR = /^---[ \t]*\r?$/m;

export interface RawDocument {
  /** 0-based index among the manifest's non-empty documents. */
  index: number;
  /** Original YAML text of just this document (trimmed). */
  raw: string;
}

/** Splits a manifest's raw text into its constituent `---`-separated
 * documents, dropping purely empty/whitespace segments (a leading or
 * trailing bare `---`, or a fully blank manifest) rather than treating them
 * as documents — matching how `kubectl apply -f` treats them as no-ops.
 * Applies MAX_YAML_BYTES first, then MAX_DOCUMENTS on the resulting list. */
export function splitDocuments(text: string, field = 'yaml'): RawDocument[] {
  checkBytes(text, field, MAX_YAML_BYTES);
  const normalized = text.replace(/\r\n/g, '\n');
  const parts = normalized.split(DOC_SEPARATOR);
  const docs: RawDocument[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.length === 0) continue;
    docs.push({ index: docs.length, raw: trimmed });
  }
  if (docs.length > MAX_DOCUMENTS) {
    throw new BoundsError(`manifest contains more than ${MAX_DOCUMENTS} documents`);
  }
  return docs;
}

export interface ParsedDocument extends RawDocument {
  /** Parsed value, or undefined if parsing failed. */
  data: unknown;
  /** Non-null exactly when data is undefined. */
  parseError: string | null;
}

/** Parses one already-split document's raw text with js-yaml, SAFELY
 * (CORE_SCHEMA — the js-yaml default, no code-executing tags exist in it)
 * and boundedly (explicit maxDepth/maxAliases). Never throws: a parse
 * failure is captured as `parseError` on the returned record so a caller
 * can attribute it to this specific document instead of aborting the
 * whole manifest. */
export function parseOneDocument(doc: RawDocument): ParsedDocument {
  try {
    const data = yaml.load(doc.raw, {
      maxDepth: MAX_YAML_DEPTH,
      maxAliases: MAX_YAML_ALIASES,
    });
    return { ...doc, data, parseError: null };
  } catch (e) {
    return { ...doc, data: undefined, parseError: errorMessage(e, 'YAML parse error') };
  }
}

/** Splits + parses a whole manifest. Throws BoundsError only for a
 * whole-input failure (oversized text, too many documents) — a malformed
 * individual document is captured per-document in the returned array's
 * `parseError`, never thrown. */
export function parseManifest(text: string, field = 'yaml'): ParsedDocument[] {
  return splitDocuments(text, field).map(parseOneDocument);
}

// ---------------------------------------------------------------------------
// Kubernetes API-object shape helpers
// ---------------------------------------------------------------------------

export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function asString(v: unknown): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return '';
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function getIn(obj: unknown, path: string[]): unknown {
  let cur: unknown = obj;
  for (const key of path) {
    if (!isPlainObject(cur)) return undefined;
    cur = cur[key];
  }
  return cur;
}

export interface RefFields {
  apiVersion: string;
  kind: string;
  name: string;
  namespace: string;
}

/** Extracts a resource's four standard coordinates. Defensive against a
 * document that parsed as valid YAML but is not a Kubernetes-shaped object
 * (e.g. a bare scalar, a ConfigMap-less list) — missing fields come back
 * as empty strings rather than throwing. */
export function toRefFields(data: unknown): RefFields {
  if (!isPlainObject(data)) {
    return { apiVersion: '', kind: '', name: '', namespace: '' };
  }
  return {
    apiVersion: asString(data.apiVersion),
    kind: asString(data.kind),
    name: asString(getIn(data, ['metadata', 'name'])),
    namespace: asString(getIn(data, ['metadata', 'namespace'])),
  };
}

/** True when a document parsed to a genuine, minimally-shaped Kubernetes
 * resource (a mapping with a non-empty kind) — used to decide whether a
 * successfully-YAML-parsed-but-not-Kubernetes-shaped document (e.g. `42`,
 * or `["a","b"]`) should be treated as "no resource here" rather than
 * crashing downstream field access. */
export function looksLikeResource(data: unknown): boolean {
  return isPlainObject(data) && typeof data.kind === 'string' && data.kind.length > 0;
}

/** Kubernetes kinds that carry a Pod template (directly or, for CronJob,
 * nested under jobTemplate) and are therefore subject to image/env/port/
 * resource/volume/serviceAccount extraction. */
export const WORKLOAD_KINDS: ReadonlySet<string> = new Set([
  'Pod', 'Deployment', 'StatefulSet', 'DaemonSet', 'Job', 'CronJob', 'ReplicaSet',
]);

/** Returns the effective Pod spec object (spec.containers/initContainers/
 * ephemeralContainers/volumes/serviceAccountName's owning object) for any
 * workload kind, following each kind's own nesting:
 *   Pod                                  -> spec
 *   Deployment/StatefulSet/DaemonSet/
 *   ReplicaSet/Job                       -> spec.template.spec
 *   CronJob                              -> spec.jobTemplate.spec.template.spec
 * Returns undefined for a non-workload kind or a document missing the
 * expected nesting (never throws). */
export function getPodSpec(data: unknown): Record<string, unknown> | undefined {
  if (!isPlainObject(data)) return undefined;
  const kind = asString(data.kind);
  let spec: unknown;
  if (kind === 'Pod') {
    spec = data.spec;
  } else if (kind === 'CronJob') {
    spec = getIn(data, ['spec', 'jobTemplate', 'spec', 'template', 'spec']);
  } else if (WORKLOAD_KINDS.has(kind)) {
    spec = getIn(data, ['spec', 'template', 'spec']);
  } else {
    return undefined;
  }
  return isPlainObject(spec) ? spec : undefined;
}

export interface ContainerEntry {
  name: string;
  container: Record<string, unknown>;
  /** "container" | "initContainer" | "ephemeralContainer" */
  containerKind: string;
  initContainer: boolean;
}

/** Flattens a Pod spec's containers, initContainers, and ephemeralContainers
 * arrays (in that order) into a uniform list, skipping any entry that is
 * not itself an object or has no name. */
export function listContainers(podSpec: Record<string, unknown>): ContainerEntry[] {
  const out: ContainerEntry[] = [];
  const groups: Array<[string, string, boolean]> = [
    ['containers', 'container', false],
    ['initContainers', 'initContainer', true],
    ['ephemeralContainers', 'ephemeralContainer', false],
  ];
  for (const [field, containerKind, initContainer] of groups) {
    for (const c of asArray(podSpec[field])) {
      if (!isPlainObject(c)) continue;
      const name = asString(c.name);
      out.push({ name, container: c, containerKind, initContainer });
    }
  }
  return out;
}

/** Resource-kind-specific label-selector locations. Value is the dotted
 * path to the selector field; `expressive` marks whether it is a full
 * LabelSelector (matchLabels + matchExpressions) vs a plain
 * map[string]string (matchLabels only, as on Service.spec.selector). */
export const SELECTOR_PATHS: ReadonlyArray<{
  kinds: ReadonlySet<string>;
  path: string[];
  pathStr: string;
  expressive: boolean;
}> = [
  {
    kinds: new Set(['Service']),
    path: ['spec', 'selector'],
    pathStr: 'spec.selector',
    expressive: false,
  },
  {
    kinds: new Set(['Deployment', 'StatefulSet', 'DaemonSet', 'ReplicaSet', 'Job']),
    path: ['spec', 'selector'],
    pathStr: 'spec.selector',
    expressive: true,
  },
  {
    kinds: new Set(['NetworkPolicy']),
    path: ['spec', 'podSelector'],
    pathStr: 'spec.podSelector',
    expressive: true,
  },
  {
    kinds: new Set(['PodDisruptionBudget']),
    path: ['spec', 'selector'],
    pathStr: 'spec.selector',
    expressive: true,
  },
  {
    kinds: new Set(['PersistentVolumeClaim']),
    path: ['spec', 'selector'],
    pathStr: 'spec.selector',
    expressive: true,
  },
];

export interface KV {
  key: string;
  value: string;
}

/** Converts a plain map[string]string-shaped YAML mapping to KV pairs,
 * sorted by key for a deterministic, order-independent result. Non-string
 * values are stringified defensively (a manifest author writing an
 * unquoted numeric or boolean label value, e.g. `version: 2`, is common
 * enough to tolerate rather than drop). */
export function mapToSortedKVs(m: unknown): KV[] {
  if (!isPlainObject(m)) return [];
  return Object.keys(m)
    .sort()
    .map((key) => ({ key, value: asString(m[key]) }));
}

export function getMetaMap(data: Record<string, unknown>, field: 'labels' | 'annotations'): unknown {
  return getIn(data, ['metadata', field]);
}

export { asString, asArray, getIn };
