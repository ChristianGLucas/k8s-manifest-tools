import { ResourceFilterRequest } from '../gen/messages_pb';
import { detectWorkloadKind } from './detect_workload_kind';
import { ctx, FIXTURE_MANIFEST } from './testkit';

describe('DetectWorkloadKind', () => {
  it('detects a Deployment as a workload and reports spec.replicas', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Deployment');
    input.setName('web');
    const result = detectWorkloadKind(ctx, input);
    expect(result.getFound()).toBe(true);
    expect(result.getIsWorkload()).toBe(true);
    expect(result.getWorkloadCategory()).toBe('Deployment');
    expect(result.getReplicasSpecified()).toBe(true);
    expect(result.getReplicas()).toBe(3);
  });

  it('detects a Service as NOT a workload', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Service');
    input.setName('web');
    const result = detectWorkloadKind(ctx, input);
    expect(result.getFound()).toBe(true);
    expect(result.getIsWorkload()).toBe(false);
    expect(result.getWorkloadCategory()).toBe('');
    expect(result.getReplicasSpecified()).toBe(false);
  });

  it('reports replicas_specified=false for a DaemonSet (no replica count concept)', () => {
    const manifest = `
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: agent
spec:
  selector:
    matchLabels:
      app: agent
  template:
    metadata:
      labels:
        app: agent
    spec:
      containers:
        - name: c
          image: x:1
`;
    const input = new ResourceFilterRequest();
    input.setYaml(manifest);
    input.setKind('DaemonSet');
    input.setName('agent');
    const result = detectWorkloadKind(ctx, input);
    expect(result.getIsWorkload()).toBe(true);
    expect(result.getWorkloadCategory()).toBe('DaemonSet');
    expect(result.getReplicasSpecified()).toBe(false);
  });

  it('returns found=false for a resource that does not exist', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    input.setKind('Deployment');
    input.setName('nope');
    const result = detectWorkloadKind(ctx, input);
    expect(result.getFound()).toBe(false);
  });

  it('requires kind and name', () => {
    const input = new ResourceFilterRequest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = detectWorkloadKind(ctx, input);
    expect(result.getError()).toContain('required');
  });
});
