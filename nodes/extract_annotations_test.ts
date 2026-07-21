import { ResourceFilterRequest } from '../gen/messages_pb';
import { extractAnnotations } from './extract_annotations';
import { ctx, FIXTURE_MANIFEST } from './testkit';

describe('ExtractAnnotations', () => {
  it('extracts annotations for every resource when kind/name are empty', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractAnnotations(ctx, input);
    expect(result.getError()).toBe('');
    const byName = new Map(
      result
        .getResourcesList()
        .map((r) => [r.getResource()!.getName() + '/' + r.getResource()!.getKind(), r.getAnnotationsList().map((a) => [a.getKey(), a.getValue()])]),
    );
    expect(byName.get('web/Deployment')).toEqual([['owner', 'platform-team']]);
    expect(byName.get('shop/Namespace')).toEqual([]);
    expect(byName.get('web/Service')).toEqual([]);
  });

  it('filters to a single resource when kind + name + namespace are set', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Deployment');
    input.setName('web');
    input.setNamespace('shop');
    const result = extractAnnotations(ctx, input);
    expect(result.getResourcesList()).toHaveLength(1);
    expect(result.getResourcesList()[0].getAnnotationsList()[0].getValue()).toBe('platform-team');
  });
});
