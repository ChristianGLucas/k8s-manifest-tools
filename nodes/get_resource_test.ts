import { ResourceFilterRequest } from '../gen/messages_pb';
import { getResource } from './get_resource';
import { ctx, FIXTURE_MANIFEST } from './testkit';

describe('GetResource', () => {
  it('finds a resource by kind + name + namespace and returns its raw YAML', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Deployment');
    input.setName('web');
    input.setNamespace('shop');
    const result = getResource(ctx, input);
    expect(result.getFound()).toBe(true);
    expect(result.getAmbiguous()).toBe(false);
    expect(result.getYaml()).toContain('kind: Deployment');
    expect(result.getYaml()).toContain('replicas: 3');
    expect(result.getResource()!.getNamespace()).toBe('shop');
  });

  it('returns found=false for a resource that does not exist', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Deployment');
    input.setName('does-not-exist');
    const result = getResource(ctx, input);
    expect(result.getFound()).toBe(false);
    expect(result.getError()).toBe('');
  });

  it('flags ambiguous=true and returns the first match when namespace is omitted and two match', () => {
    const twoNamespaces = `
apiVersion: v1
kind: ConfigMap
metadata:
  name: shared
  namespace: a
data:
  which: a
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: shared
  namespace: b
data:
  which: b
`;
    const input = new ResourceFilterRequest();
    input.setYaml(twoNamespaces);
    input.setKind('ConfigMap');
    input.setName('shared');
    const result = getResource(ctx, input);
    expect(result.getFound()).toBe(true);
    expect(result.getAmbiguous()).toBe(true);
    expect(result.getResource()!.getNamespace()).toBe('a');
  });

  it('requires kind and name', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = getResource(ctx, input);
    expect(result.getError()).toContain('required');
  });
});
