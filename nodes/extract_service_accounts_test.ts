import { Manifest } from '../gen/messages_pb';
import { extractServiceAccounts } from './extract_service_accounts';
import { ctx, FIXTURE_MANIFEST, FIXTURE_SERVICE_ACCOUNT_ORACLE } from './testkit';

describe('ExtractServiceAccounts', () => {
  it('extracts the referenced ServiceAccount and automount setting', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractServiceAccounts(ctx, input);
    expect(result.getError()).toBe('');
    expect(result.getRefsList()).toHaveLength(1);
    const ref = result.getRefsList()[0];
    expect(ref.getServiceAccountName()).toBe(FIXTURE_SERVICE_ACCOUNT_ORACLE.serviceAccountName);
    expect(ref.getAutomountServiceAccountToken()).toBe(FIXTURE_SERVICE_ACCOUNT_ORACLE.automountServiceAccountToken);
    expect(ref.getAutomountSpecified()).toBe(FIXTURE_SERVICE_ACCOUNT_ORACLE.automountSpecified);
  });

  it('reports an entry with empty name and automount_specified=false when neither field is set', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: p
spec:
  containers:
    - name: c
      image: x:1
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractServiceAccounts(ctx, input);
    expect(result.getRefsList()).toHaveLength(1);
    expect(result.getRefsList()[0].getServiceAccountName()).toBe('');
    expect(result.getRefsList()[0].getAutomountSpecified()).toBe(false);
  });

  it('falls back to the deprecated serviceAccount alias', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: p
spec:
  serviceAccount: legacy-sa
  containers:
    - name: c
      image: x:1
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractServiceAccounts(ctx, input);
    expect(result.getRefsList()[0].getServiceAccountName()).toBe('legacy-sa');
  });

  it('contributes nothing for a non-workload resource', () => {
    const input = new Manifest();
    input.setYaml('apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: cm\n');
    const result = extractServiceAccounts(ctx, input);
    expect(result.getRefsList()).toHaveLength(0);
  });
});
