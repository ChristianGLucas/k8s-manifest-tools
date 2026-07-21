import { Manifest } from '../gen/messages_pb';
import { countResourcesByKind } from './count_resources_by_kind';
import { ctx, FIXTURE_MANIFEST } from './testkit';

describe('CountResourcesByKind', () => {
  it('builds an alphabetically-sorted kind histogram with the correct total', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = countResourcesByKind(ctx, input);
    expect(result.getError()).toBe('');
    const counts = result.getCountsList().map((c) => [c.getKind(), c.getCount()]);
    expect(counts).toEqual([
      ['Deployment', 1],
      ['Namespace', 1],
      ['Service', 1],
    ]);
    expect(result.getTotal()).toBe(3);
  });

  it('counts repeated kinds correctly', () => {
    const manifest = `
apiVersion: v1
kind: ConfigMap
metadata:
  name: a
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: b
---
apiVersion: v1
kind: Secret
metadata:
  name: c
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = countResourcesByKind(ctx, input);
    const counts = result.getCountsList().map((c) => [c.getKind(), c.getCount()]);
    expect(counts).toEqual([
      ['ConfigMap', 2],
      ['Secret', 1],
    ]);
    expect(result.getTotal()).toBe(3);
  });

  it('excludes a malformed document from the histogram and reports it as an issue', () => {
    const input = new Manifest();
    input.setYaml('kind: ConfigMap\nmetadata:\n  name: a\n---\nkind: ConfigMap\n metadata:\n  name: bad\n');
    const result = countResourcesByKind(ctx, input);
    expect(result.getTotal()).toBe(1);
    expect(result.getIssuesList()).toHaveLength(1);
  });
});
