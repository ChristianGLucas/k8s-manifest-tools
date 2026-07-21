import { ResourceFilterRequest } from '../gen/messages_pb';
import { extractLabels } from './extract_labels';
import { ctx, FIXTURE_MANIFEST } from './testkit';

describe('ExtractLabels', () => {
  it('extracts labels for every resource when kind/name are empty', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractLabels(ctx, input);
    expect(result.getError()).toBe('');
    const byName = new Map(
      result.getResourcesList().map((r) => [r.getResource()!.getName() + '/' + r.getResource()!.getKind(), r.getLabelsList().map((l) => [l.getKey(), l.getValue()])]),
    );
    expect(byName.get('shop/Namespace')).toEqual([['team', 'commerce']]);
    // Sorted alphabetically by key: app, tier.
    expect(byName.get('web/Deployment')).toEqual([
      ['app', 'web'],
      ['tier', 'frontend'],
    ]);
    // Service has no labels — still present, with an empty list.
    expect(byName.get('web/Service')).toEqual([]);
  });

  it('filters to a single resource when kind + name are set', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Deployment');
    input.setName('web');
    const result = extractLabels(ctx, input);
    expect(result.getResourcesList()).toHaveLength(1);
    expect(result.getResourcesList()[0].getLabelsList().map((l) => l.getKey())).toEqual(['app', 'tier']);
  });
});
