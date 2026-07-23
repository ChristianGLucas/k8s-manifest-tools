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

## Use it from your agent or app

Every node in this package is a **live, auto-scaling API endpoint** on the
[Axiom](https://axiomide.com) marketplace — call it from an AI agent or your own
code, with nothing to self-host.

**📦 See it on the marketplace:**
https://dev.axiomide.com/marketplace/christiangeorgelucas/k8s-manifest-tools@0.1.0

**Hook it up to an AI agent (MCP).** Add Axiom's hosted MCP server to any MCP
client and every node becomes a typed tool your agent can call — search the
catalog, inspect a schema, and invoke it directly.

```bash
# Claude Code
claude mcp add --transport http axiom https://api.axiomide.com/mcp \
  --header "Authorization: Bearer $AXIOM_API_KEY"
```

Claude Desktop, Cursor, or any config-based client:

```json
{
  "mcpServers": {
    "axiom": {
      "type": "http",
      "url": "https://api.axiomide.com/mcp",
      "headers": { "Authorization": "Bearer YOUR_AXIOM_API_KEY" }
    }
  }
}
```

**Call it from the CLI.**

```bash
axiom invoke christiangeorgelucas/k8s-manifest-tools/SplitManifest --input '{ ... }'
```

**Call it over HTTP.**

```bash
curl -X POST https://api.axiomide.com/invocations/v1/nodes/christiangeorgelucas/k8s-manifest-tools/0.1.0/SplitManifest \
  -H "Authorization: Bearer $AXIOM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ ... }'
```

> Input/output schema for each node is on the marketplace page above, or via
> `axiom inspect node christiangeorgelucas/k8s-manifest-tools/SplitManifest`.

### Get started free

Install the CLI:

```bash
# macOS / Linux — Homebrew
brew install axiomide/tap/axiom

# macOS / Linux — install script
curl -fsSL https://raw.githubusercontent.com/AxiomIDE/axiom-releases/main/install.sh | sh
```

**Windows:** download the `windows/amd64` `.zip` from the
[releases page](https://github.com/AxiomIDE/axiom-releases/releases), unzip it,
and put `axiom.exe` on your `PATH`.

Then `axiom version` to verify, `axiom login` (GitHub or Google) to authenticate,
and create an API key under **Console → API Keys**. Docs and sign-up at
**[axiomide.com](https://axiomide.com)**.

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
