import { Manifest } from '../gen/messages_pb';
import { splitManifest } from './split_manifest';
import { ctx, FIXTURE_MANIFEST, FIXTURE_MALFORMED_MANIFEST, FIXTURE_RESOURCE_COUNT } from './testkit';

describe('SplitManifest', () => {
  it('splits a 3-document manifest into 3 parsed documents with correct coordinates', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = splitManifest(ctx, input);
    expect(result.getError()).toBe('');
    const docs = result.getDocumentsList();
    expect(docs).toHaveLength(FIXTURE_RESOURCE_COUNT);
    expect(docs.map((d) => d.getIndex())).toEqual([0, 1, 2]);
    expect(docs.every((d) => d.getParsed())).toBe(true);
    expect(docs.map((d) => d.getResource()!.getKind())).toEqual(['Namespace', 'Deployment', 'Service']);
    expect(docs[1].getResource()!.getName()).toBe('web');
    expect(docs[1].getResource()!.getNamespace()).toBe('shop');
    // Raw text of each split document actually contains that document's own content.
    expect(docs[1].getYaml()).toContain('kind: Deployment');
    expect(docs[1].getYaml()).not.toContain('kind: Namespace');
  });

  it('reports a malformed document by index without aborting the other documents', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MALFORMED_MANIFEST);
    const result = splitManifest(ctx, input);
    expect(result.getError()).toBe('');
    const docs = result.getDocumentsList();
    expect(docs).toHaveLength(3);
    expect(docs[0].getParsed()).toBe(true);
    expect(docs[1].getParsed()).toBe(false);
    expect(docs[1].getParseError()).not.toBe('');
    expect(docs[2].getParsed()).toBe(true);
    expect(docs[2].getResource()!.getName()).toBe('good-two');
  });

  it('handles a large input without crashing (size limits are the platform\'s job)', () => {
    const input = new Manifest();
    input.setYaml('a: '.repeat(1_500_000));
    const result = splitManifest(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getDocumentsList().length).toBeGreaterThan(0);
  });

  it('handles a manifest with many documents without crashing', () => {
    const input = new Manifest();
    input.setYaml(Array.from({ length: 501 }, (_, i) => `kind: ConfigMap\nmetadata:\n  name: cm-${i}`).join('\n---\n'));
    const result = splitManifest(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getDocumentsList()).toHaveLength(501);
  });

  it('is deterministic across repeated invocations on the same input', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const a = splitManifest(ctx, input).toObject();
    const b = splitManifest(ctx, input).toObject();
    expect(a).toEqual(b);
  });

  it('drops leading/trailing bare "---" separators as empty documents, not errors', () => {
    const input = new Manifest();
    input.setYaml('---\nkind: ConfigMap\nmetadata:\n  name: only\n---\n');
    const result = splitManifest(ctx, input);
    expect(result.getDocumentsList()).toHaveLength(1);
    expect(result.getDocumentsList()[0].getResource()!.getName()).toBe('only');
  });
});
