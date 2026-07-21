import { Manifest } from '../gen/messages_pb';
import { extractSelectors } from './extract_selectors';
import { ctx, FIXTURE_MANIFEST, FIXTURE_SELECTOR_ORACLE } from './testkit';

describe('ExtractSelectors', () => {
  it('extracts the Deployment matchLabels + matchExpressions LabelSelector', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractSelectors(ctx, input);
    expect(result.getError()).toBe('');
    const deployment = result.getSelectorsList().find((s) => s.getResource()!.getKind() === 'Deployment')!;
    expect(deployment.getSelectorPath()).toBe('spec.selector');
    expect(deployment.getMatchLabelsList().map((l) => [l.getKey(), l.getValue()])).toEqual(
      FIXTURE_SELECTOR_ORACLE.deploymentMatchLabels.map((l) => [l.key, l.value]),
    );
    const exprs = deployment.getMatchExpressionsList();
    expect(exprs).toHaveLength(1);
    expect(exprs[0].getKey()).toBe('tier');
    expect(exprs[0].getOperator()).toBe('In');
    expect(exprs[0].getValuesList()).toEqual(['frontend', 'edge']);
  });

  it('extracts the Service plain-map selector (matchLabels only, no matchExpressions)', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractSelectors(ctx, input);
    const service = result.getSelectorsList().find((s) => s.getResource()!.getKind() === 'Service')!;
    expect(service.getMatchLabelsList().map((l) => [l.getKey(), l.getValue()])).toEqual(
      FIXTURE_SELECTOR_ORACLE.serviceMatchLabels.map((l) => [l.key, l.value]),
    );
    expect(service.getMatchExpressionsList()).toHaveLength(0);
  });

  it('extracts NetworkPolicy.spec.podSelector', () => {
    const manifest = `
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
spec:
  podSelector:
    matchLabels:
      role: db
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractSelectors(ctx, input);
    expect(result.getSelectorsList()).toHaveLength(1);
    expect(result.getSelectorsList()[0].getSelectorPath()).toBe('spec.podSelector');
  });

  it('contributes nothing for a kind with no known selector location', () => {
    const input = new Manifest();
    input.setYaml('apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: cm\n');
    const result = extractSelectors(ctx, input);
    expect(result.getSelectorsList()).toHaveLength(0);
  });
});
