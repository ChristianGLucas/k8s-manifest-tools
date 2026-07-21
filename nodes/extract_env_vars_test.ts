import { Manifest } from '../gen/messages_pb';
import { extractEnvVars } from './extract_env_vars';
import { ctx, FIXTURE_MANIFEST, FIXTURE_ENV_ORACLE } from './testkit';

describe('ExtractEnvVars', () => {
  it('extracts literal, secretKeyRef, and envFrom entries', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractEnvVars(ctx, input);
    expect(result.getError()).toBe('');
    const envVars = result.getEnvVarsList().map((e) => ({
      name: e.getName(),
      value: e.getValue(),
      valueFrom: e.getValueFrom(),
      fromEnvFrom: e.getFromEnvFrom(),
    }));
    expect(envVars).toEqual(FIXTURE_ENV_ORACLE);
  });

  it('describes configMapKeyRef, fieldRef, and resourceFieldRef sources', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: p
spec:
  containers:
    - name: c
      image: x:1
      env:
        - name: FROM_CM
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: LEVEL
        - name: POD_NAME
          valueFrom:
            fieldRef:
              fieldPath: metadata.name
        - name: CPU_LIMIT
          valueFrom:
            resourceFieldRef:
              resource: limits.cpu
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractEnvVars(ctx, input);
    const byName = new Map(result.getEnvVarsList().map((e) => [e.getName(), e.getValueFrom()]));
    expect(byName.get('FROM_CM')).toBe('configMapKeyRef:app-config.LEVEL');
    expect(byName.get('POD_NAME')).toBe('fieldRef:metadata.name');
    expect(byName.get('CPU_LIMIT')).toBe('resourceFieldRef:limits.cpu');
  });

  it('never reproduces a secret VALUE, only the reference', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractEnvVars(ctx, input);
    const dbPassword = result.getEnvVarsList().find((e) => e.getName() === 'DB_PASSWORD')!;
    expect(dbPassword.getValue()).toBe('');
    expect(dbPassword.getValueFrom()).toBe('secretKeyRef:db-creds.PASSWORD');
  });
});
