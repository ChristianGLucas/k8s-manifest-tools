import { Manifest } from '../gen/messages_pb';
import { extractImages } from './extract_images';
import { ctx, FIXTURE_MANIFEST, FIXTURE_IMAGES_ORACLE } from './testkit';

describe('ExtractImages', () => {
  // INDEPENDENT ORACLE: FIXTURE_IMAGES_ORACLE in testkit.ts was transcribed
  // by hand from the fixture manifest's YAML text, not derived by running
  // this node.
  it('extracts every container image (regular + init) tagged with resource/container/kind', () => {
    const input = new Manifest();
    input.setYaml(FIXTURE_MANIFEST);
    const result = extractImages(ctx, input);
    expect(result.getError()).toBe('');
    const images = result.getImagesList().map((i) => ({
      resourceName: i.getResource()!.getName(),
      containerName: i.getContainerName(),
      image: i.getImage(),
      containerKind: i.getContainerKind(),
    }));
    expect(images).toEqual(FIXTURE_IMAGES_ORACLE);
  });

  it('includes ephemeralContainers images', () => {
    const manifest = `
apiVersion: v1
kind: Pod
metadata:
  name: debug-me
spec:
  containers:
    - name: main
      image: myco/app:1.0.0
  ephemeralContainers:
    - name: debugger
      image: busybox:1.36
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractImages(ctx, input);
    const images = result.getImagesList().map((i) => ({ name: i.getContainerName(), image: i.getImage(), kind: i.getContainerKind() }));
    expect(images).toEqual([
      { name: 'main', image: 'myco/app:1.0.0', kind: 'container' },
      { name: 'debugger', image: 'busybox:1.36', kind: 'ephemeralContainer' },
    ]);
  });

  it('contributes nothing for non-workload resources (e.g. a bare Namespace/Service)', () => {
    const input = new Manifest();
    input.setYaml('apiVersion: v1\nkind: Namespace\nmetadata:\n  name: only-a-namespace\n');
    const result = extractImages(ctx, input);
    expect(result.getImagesList()).toHaveLength(0);
  });

  it('extracts CronJob images via the nested jobTemplate path', () => {
    const manifest = `
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly
spec:
  schedule: "0 0 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: runner
              image: myco/batch:3.0.0
`;
    const input = new Manifest();
    input.setYaml(manifest);
    const result = extractImages(ctx, input);
    expect(result.getImagesList()).toHaveLength(1);
    expect(result.getImagesList()[0].getImage()).toBe('myco/batch:3.0.0');
  });
});
