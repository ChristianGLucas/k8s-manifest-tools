import { Manifest } from '../gen/messages_pb';
import { extractResourceLimits } from './extract_resource_limits';
import { ctx, FIXTURE_MANIFEST, FIXTURE_RESOURCES_ORACLE } from './testkit';

describe('ExtractResourceLimits', () => {
  it('extracts cpu/memory requests+limits as raw quantity strings', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractResourceLimits(ctx, input);
    expect(result.getError()).toBe('');
    const app = result.getContainersList().find((c) => c.getContainerName() === 'app')!;
    expect(app.getCpuRequest()).toBe(FIXTURE_RESOURCES_ORACLE.cpuRequest);
    expect(app.getMemoryRequest()).toBe(FIXTURE_RESOURCES_ORACLE.memoryRequest);
    expect(app.getCpuLimit()).toBe(FIXTURE_RESOURCES_ORACLE.cpuLimit);
    expect(app.getMemoryLimit()).toBe(FIXTURE_RESOURCES_ORACLE.memoryLimit);
  });

  it('leaves fields empty (not an error) when the container sets no resources block', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractResourceLimits(ctx, input);
    const migrate = result.getContainersList().find((c) => c.getContainerName() === 'migrate')!;
    expect(migrate.getInitContainer()).toBe(true);
    expect(migrate.getCpuRequest()).toBe('');
    expect(migrate.getMemoryRequest()).toBe('');
    expect(migrate.getCpuLimit()).toBe('');
    expect(migrate.getMemoryLimit()).toBe('');
  });

  it('handles a requests-only container (no limits set)', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: p
spec:
  containers:
    - name: c
      image: x:1
      resources:
        requests:
          cpu: 100m
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractResourceLimits(ctx, input);
    const c = result.getContainersList()[0];
    expect(c.getCpuRequest()).toBe('100m');
    expect(c.getMemoryRequest()).toBe('');
    expect(c.getCpuLimit()).toBe('');
  });
});
