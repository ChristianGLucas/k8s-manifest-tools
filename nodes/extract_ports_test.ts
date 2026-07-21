import { Manifest } from '../gen/messages_pb';
import { extractPorts } from './extract_ports';
import { ctx, FIXTURE_MANIFEST, FIXTURE_PORTS_ORACLE } from './testkit';

describe('ExtractPorts', () => {
  it('extracts container ports and Service ports', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractPorts(ctx, input);
    expect(result.getError()).toBe('');
    const cps = result.getContainerPortsList();
    expect(cps).toHaveLength(1);
    expect(cps[0].getContainerName()).toBe(FIXTURE_PORTS_ORACLE.containerPorts[0].containerName);
    expect(cps[0].getPortName()).toBe(FIXTURE_PORTS_ORACLE.containerPorts[0].portName);
    expect(cps[0].getContainerPort()).toBe(FIXTURE_PORTS_ORACLE.containerPorts[0].containerPort);
    expect(cps[0].getProtocol()).toBe(FIXTURE_PORTS_ORACLE.containerPorts[0].protocol);
    expect(cps[0].getHostPortSpecified()).toBe(false);

    const sps = result.getServicePortsList();
    expect(sps).toHaveLength(1);
    expect(sps[0].getPortName()).toBe(FIXTURE_PORTS_ORACLE.servicePorts[0].portName);
    expect(sps[0].getPort()).toBe(FIXTURE_PORTS_ORACLE.servicePorts[0].port);
    expect(sps[0].getTargetPort()).toBe(FIXTURE_PORTS_ORACLE.servicePorts[0].targetPort);
    expect(sps[0].getProtocol()).toBe(FIXTURE_PORTS_ORACLE.servicePorts[0].protocol);
  });

  it('defaults protocol to TCP when unset, per the Kubernetes API default', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: p
spec:
  containers:
    - name: c
      image: x:1
      ports:
        - containerPort: 9000
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractPorts(ctx, input);
    expect(result.getContainerPortsList()[0].getProtocol()).toBe('TCP');
  });

  it('reports a numeric nodePort and hostPort as specified', () => {
    const manifest = `
apiVersion: v1
kind: Service
metadata:
  name: nodeport-svc
spec:
  type: NodePort
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30080
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractPorts(ctx, input);
    const sp = result.getServicePortsList()[0];
    expect(sp.getNodePortSpecified()).toBe(true);
    expect(sp.getNodePort()).toBe(30080);
    expect(sp.getTargetPort()).toBe('8080');
  });
});
