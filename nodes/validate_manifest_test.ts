import { Manifest } from '../gen/messages_pb';
import { validateManifest } from './validate_manifest';
import { ctx, FIXTURE_MANIFEST, FIXTURE_MALFORMED_MANIFEST } from './testkit';

describe('ValidateManifest', () => {
  it('reports a well-formed manifest as valid with zero violations', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = validateManifest(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getValid()).toBe(true);
    expect(result.getViolationsList()).toHaveLength(0);
    expect(result.getDocumentCount()).toBe(3);
  });

  it('flags a missing metadata.name with the right document index', () => {
    const manifest = `
apiVersion: v1
kind: ConfigMap
metadata:
  labels:
    app: x
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: fine
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = validateManifest(ctx, input);
    expect(result.getValid()).toBe(false);
    expect(result.getViolationsList()).toHaveLength(1);
    expect(result.getViolationsList()[0].getDocumentIndex()).toBe(0);
    expect(result.getViolationsList()[0].getMessage()).toContain('metadata.name');
  });

  it('flags a missing apiVersion and a missing kind independently', () => {
    const manifest = 'kind: ConfigMap\nmetadata:\n  name: no-api-version\n';
    const input = new Manifest();
    input.setYaml(manifest);
    const result = validateManifest(ctx, input);
    expect(result.getValid()).toBe(false);
    expect(result.getViolationsList()[0].getMessage()).toContain('apiVersion');
  });

  it('flags a YAML parse error as a violation with the failing document index', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MALFORMED_MANIFEST);
    const result = validateManifest(ctx, input);
    expect(result.getValid()).toBe(false);
    const parseViolation = result.getViolationsList().find((v) => v.getMessage().includes('YAML parse error'));
    expect(parseViolation).toBeDefined();
    expect(parseViolation!.getDocumentIndex()).toBe(1);
    expect(result.getDocumentCount()).toBe(3);
  });

  it('flags a document that is not a YAML mapping (e.g. a bare scalar)', () => {
    const input = new Manifest();
    input.setYaml('just a plain string, not a mapping');
    const result = validateManifest(ctx, input);
    expect(result.getValid()).toBe(false);
    expect(result.getViolationsList()[0].getMessage()).toContain('not a YAML mapping');
  });
});
