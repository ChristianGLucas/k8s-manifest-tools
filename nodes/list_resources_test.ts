import { Manifest } from '../gen/messages_pb';
import { listResources } from './list_resources';
import { ctx, FIXTURE_MANIFEST, FIXTURE_MALFORMED_MANIFEST } from './testkit';

describe('ListResources', () => {
  it('lists every resource with its coordinates, in document order', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = listResources(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getIssuesList()).toHaveLength(0);
    const resources = result.getResourcesList().map((r) => ({
      apiVersion: r.getApiVersion(),
      kind: r.getKind(),
      name: r.getName(),
      namespace: r.getNamespace(),
    }));
    expect(resources).toEqual([
      { apiVersion: 'v1', kind: 'Namespace', name: 'shop', namespace: '' },
      { apiVersion: 'apps/v1', kind: 'Deployment', name: 'web', namespace: 'shop' },
      { apiVersion: 'v1', kind: 'Service', name: 'web', namespace: 'shop' },
    ]);
  });

  it('omits a malformed document from resources and reports it as an issue by index', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MALFORMED_MANIFEST);
    const result = listResources(ctx, input);
    expect(result.getResourcesList().map((r) => r.getName())).toEqual(['good-one', 'good-two']);
    expect(result.getIssuesList()).toHaveLength(1);
    expect(result.getIssuesList()[0].getDocumentIndex()).toBe(1);
  });

  it('returns an empty list (not an error) for an empty manifest', () => {
    const input = new Manifest();
    input.setYaml('');
    const result = listResources(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getResourcesList()).toHaveLength(0);
  });
});
