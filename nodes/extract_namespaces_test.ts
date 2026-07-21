import { Manifest } from '../gen/messages_pb';
import { extractNamespaces } from './extract_namespaces';
import { ctx, FIXTURE_MANIFEST, FIXTURE_NAMESPACES_ORACLE } from './testkit';

describe('ExtractNamespaces', () => {
  it('extracts every distinct namespace, sorted', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractNamespaces(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getNamespacesList()).toEqual(FIXTURE_NAMESPACES_ORACLE);
  });

  it('deduplicates and sorts across many resources', () => {
    const manifest = `
apiVersion: v1
kind: ConfigMap
metadata:
  name: a
  namespace: zeta
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: b
  namespace: alpha
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: c
  namespace: zeta
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractNamespaces(ctx, input);
    expect(result.getNamespacesList()).toEqual(['alpha', 'zeta']);
  });

  it('returns an empty list for cluster-scoped-only resources', () => {
    const input = new Manifest();
    input.setYaml('apiVersion: v1\nkind: Namespace\nmetadata:\n  name: shop\n');
    const result = extractNamespaces(ctx, input);
    expect(result.getNamespacesList()).toHaveLength(0);
  });
});
