import { Manifest } from '../gen/messages_pb';
import { extractVolumes } from './extract_volumes';
import { ctx, FIXTURE_MANIFEST, FIXTURE_VOLUMES_ORACLE, FIXTURE_VOLUME_MOUNTS_ORACLE } from './testkit';

describe('ExtractVolumes', () => {
  it('extracts volumes with their type and source reference', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractVolumes(ctx, input);
    expect(result.getError()).toBe('');
    const volumes = result.getVolumesList().map((v) => ({ name: v.getName(), volumeType: v.getVolumeType(), sourceRef: v.getSourceRef() }));
    expect(volumes).toEqual(FIXTURE_VOLUMES_ORACLE);
  });

  it('extracts volumeMounts with path/readOnly', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractVolumes(ctx, input);
    const mounts = result.getVolumeMountsList().map((m) => ({
      containerName: m.getContainerName(),
      volumeName: m.getVolumeName(),
      mountPath: m.getMountPath(),
      readOnly: m.getReadOnly(),
    }));
    expect(mounts).toEqual(FIXTURE_VOLUME_MOUNTS_ORACLE);
  });

  it('describes hostPath and persistentVolumeClaim sources', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: p
spec:
  containers:
    - name: c
      image: x:1
  volumes:
    - name: host
      hostPath:
        path: /var/log
    - name: data
      persistentVolumeClaim:
        claimName: data-pvc
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractVolumes(ctx, input);
    const byName = new Map(result.getVolumesList().map((v) => [v.getName(), { type: v.getVolumeType(), ref: v.getSourceRef() }]));
    expect(byName.get('host')).toEqual({ type: 'hostPath', ref: '/var/log' });
    expect(byName.get('data')).toEqual({ type: 'persistentVolumeClaim', ref: 'data-pvc' });
  });
});
