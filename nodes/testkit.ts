// Shared test context and fixture manifests for k8s-manifest-tools node
// unit tests. Not a node and not a test file (no describe/it), so it is
// neither registered as a node nor collected by jest.
import {
  AxiomContext,
  AxiomLogger,
  AxiomSecrets,
  AxiomReflection,
  AxiomMutation,
} from '../gen/axiomContext';

const reflection: AxiomReflection = {
  flow: {
    nodes: [],
    edges: [],
    loopEdges: [],
    position: { currentInstance: 0, depth: 0, loopIterations: {}, subflowStackGraphIds: [] },
    graphId: '',
  },
};

const mutation: AxiomMutation = {
  flow: {
    addNode: (_p: string, _v: string) => 0,
    addEdge: (_s: number, _d: number) => {},
  },
};

export const ctx: AxiomContext = {
  log: { debug: () => {}, info: () => {}, warn: () => {}, error: () => {} } satisfies AxiomLogger,
  secrets: { get: (_n: string): [string, boolean] => ['', false] } satisfies AxiomSecrets,
  executionId: 'test-execution-id',
  flowId: 'test-flow-id',
  tenantId: 'test-tenant-id',
  reflection,
  mutation,
};

/**
 * FIXTURE — a 3-document manifest (Namespace, Deployment, Service) hand-
 * authored to exercise the common workload shape end to end. Every field
 * used by an oracle assertion below is transcribed BY HAND into the
 * `*_ORACLE` constants beneath it — the oracle is not derived by running
 * this package's own nodes, so it catches a wrong extraction, not just a
 * crash.
 */
export const FIXTURE_MANIFEST = `
apiVersion: v1
kind: Namespace
metadata:
  name: shop
  labels:
    team: commerce
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: shop
  labels:
    app: web
    tier: frontend
  annotations:
    owner: platform-team
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
    matchExpressions:
      - key: tier
        operator: In
        values:
          - frontend
          - edge
  template:
    metadata:
      labels:
        app: web
    spec:
      serviceAccountName: web-sa
      automountServiceAccountToken: false
      initContainers:
        - name: migrate
          image: myco/migrate:1.2.0
      containers:
        - name: app
          image: myco/web:2.4.1
          ports:
            - name: http
              containerPort: 8080
              protocol: TCP
          env:
            - name: LOG_LEVEL
              value: info
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-creds
                  key: PASSWORD
          envFrom:
            - configMapRef:
                name: app-config
          resources:
            requests:
              cpu: 250m
              memory: 128Mi
            limits:
              cpu: 500m
              memory: 256Mi
          volumeMounts:
            - name: cache
              mountPath: /var/cache
              readOnly: true
      volumes:
        - name: cache
          emptyDir: {}
        - name: config
          configMap:
            name: app-config
---
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: shop
spec:
  selector:
    app: web
  ports:
    - name: http
      port: 80
      targetPort: http
      protocol: TCP
`;

export const FIXTURE_RESOURCE_COUNT = 3;

// listContainers (lib.ts) walks containers, THEN initContainers, THEN
// ephemeralContainers — a fixed, deterministic order independent of
// whichever order the manifest author happened to write those YAML keys
// in (the fixture below writes initContainers first; the extraction order
// is still containers-first, by design).
export const FIXTURE_IMAGES_ORACLE = [
  { resourceName: 'web', containerName: 'app', image: 'myco/web:2.4.1', containerKind: 'container' },
  { resourceName: 'web', containerName: 'migrate', image: 'myco/migrate:1.2.0', containerKind: 'initContainer' },
];

export const FIXTURE_NAMESPACES_ORACLE = ['shop'];

export const FIXTURE_ENV_ORACLE = [
  { name: 'LOG_LEVEL', value: 'info', valueFrom: '', fromEnvFrom: false },
  { name: 'DB_PASSWORD', value: '', valueFrom: 'secretKeyRef:db-creds.PASSWORD', fromEnvFrom: false },
  { name: '', value: '', valueFrom: 'envFrom.configMapRef:app-config', fromEnvFrom: true },
];

export const FIXTURE_PORTS_ORACLE = {
  containerPorts: [{ containerName: 'app', portName: 'http', containerPort: 8080, protocol: 'TCP' }],
  servicePorts: [{ portName: 'http', port: 80, targetPort: 'http', protocol: 'TCP' }],
};

export const FIXTURE_RESOURCES_ORACLE = {
  cpuRequest: '250m',
  memoryRequest: '128Mi',
  cpuLimit: '500m',
  memoryLimit: '256Mi',
};

export const FIXTURE_VOLUMES_ORACLE = [
  { name: 'cache', volumeType: 'emptyDir', sourceRef: '' },
  { name: 'config', volumeType: 'configMap', sourceRef: 'app-config' },
];

export const FIXTURE_VOLUME_MOUNTS_ORACLE = [
  { containerName: 'app', volumeName: 'cache', mountPath: '/var/cache', readOnly: true },
];

export const FIXTURE_SERVICE_ACCOUNT_ORACLE = {
  serviceAccountName: 'web-sa',
  automountServiceAccountToken: false,
  automountSpecified: true,
};

export const FIXTURE_SELECTOR_ORACLE = {
  deploymentMatchLabels: [{ key: 'app', value: 'web' }],
  deploymentMatchExpressions: [{ key: 'tier', operator: 'In', values: ['frontend', 'edge'] }],
  serviceMatchLabels: [{ key: 'app', value: 'web' }],
};

/** A manifest with one structurally-invalid YAML document (bad indentation)
 * sandwiched between two valid ones — for per-document error attribution. */
export const FIXTURE_MALFORMED_MANIFEST = `
apiVersion: v1
kind: ConfigMap
metadata:
  name: good-one
data:
  key: value
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: bad one
 data:
  key: value
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: good-two
`;
