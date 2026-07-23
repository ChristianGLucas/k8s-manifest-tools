# k8s-manifest-tools

Deterministic, **Kubernetes-semantic** parsing and inspection of Kubernetes YAML
manifests — built for the [Axiom](https://axiomide.com) marketplace, handle
`christiangeorgelucas`.

This is deliberately distinct from generic YAML/JSON conversion (see
[`dataformat-tools`](https://github.com/ChristianGLucas/dataformat-tools)): this
package understands `kind`/`apiVersion`/`metadata`/`spec` structure and pulls out
exactly what a DevOps agent needs from a manifest, rather than converting text
between formats.

The manifest is always supplied as text by the caller — there is no cluster
access, no `kubectl`, no network call, no wall-clock, and no randomness. Every
node is a pure, deterministic function of its input.

## Nodes

- **SplitManifest** — split a `---`-separated multi-document manifest into its
  individual documents.
- **ListResources** — list every resource's apiVersion/kind/name/namespace.
- **GetResource** — fetch one resource's raw YAML by kind + name (+ namespace).
- **ExtractImages** — every container image (containers/initContainers/
  ephemeralContainers) across every workload kind — the key node for image
  scanning/inventory.
- **ExtractNamespaces** — every distinct namespace used in the manifest.
- **ExtractLabels** / **ExtractAnnotations** — a resource's (or every
  resource's) labels/annotations.
- **ExtractSelectors** — every label selector (`matchLabels` +
  `matchExpressions`) on Deployments, Services, NetworkPolicies, etc.
- **ExtractPorts** — container ports and Service ports.
- **ExtractEnvVars** — every container env var, including `valueFrom` and
  `envFrom` references (never a secret's actual value).
- **ExtractResourceLimits** — cpu/memory requests + limits per container.
- **ExtractVolumes** — volumes and their mounts.
- **ExtractServiceAccounts** — the ServiceAccount referenced by each workload.
- **DetectWorkloadKind** — classify a resource as a workload kind (and its
  replica count, where applicable).
- **CountResourcesByKind** — a kind → count histogram.
- **ValidateManifest** — basic structural validation (apiVersion/kind/
  metadata.name present), with per-document violation reporting.

## Implementation

Parsing is done with [`js-yaml`](https://github.com/nodeca/js-yaml) (MIT),
using its default `CORE_SCHEMA` — safe by construction, since js-yaml v4+ has
no tag capable of constructing an arbitrary JS object or executing code
(no `!!js/function`, no `!!js/regexp`). Explicit `maxDepth`/`maxAliases`
bounds are set on every parse call as defense-in-depth, on top of this
package's own byte-size (3 MB) and document-count (500) ceilings. All
Kubernetes-object knowledge (which field, at which path, on which kind, means
"container image" / "env var" / "volume mount") is this package's own code —
not a wrapped Kubernetes client.

A malformed document never aborts the whole manifest: it is reported with its
0-based document index, and every other document still processes normally.

## License

MIT — see [LICENSE](LICENSE).
