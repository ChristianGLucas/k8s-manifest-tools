import { Manifest, ExtractImagesResult, ContainerImage, DocumentIssue, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import {
  parseManifest,
  toRefFields,
  looksLikeResource,
  getPodSpec,
  listContainers,
  errorMessage,
  BoundsError,
} from './lib';

function refMessage(ref: ReturnType<typeof toRefFields>): ResourceRef {
  const r = new ResourceRef();
  r.setApiVersion(ref.apiVersion);
  r.setKind(ref.kind);
  r.setName(ref.name);
  r.setNamespace(ref.namespace);
  return r;
}

/**
 * Extract every container image referenced across a manifest — from
 * containers, initContainers, AND ephemeralContainers, on every Pod-spec-
 * bearing resource kind (Pod, Deployment, StatefulSet, DaemonSet, Job,
 * CronJob, ReplicaSet — CronJob via its nested jobTemplate.spec.template.spec).
 * The key node for image scanning/inventory: one call returns every image a
 * manifest would actually run, each tagged with its owning resource,
 * container name, and whether it's a regular/init/ephemeral container.
 * Non-workload resources contribute nothing (not an error).
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractImages(ax: AxiomContext, input: Manifest): ExtractImagesResult {
  const out = new ExtractImagesResult();
  try {
    const docs = parseManifest(input.getYaml());
    const images: ContainerImage[] = [];
    const issues: DocumentIssue[] = [];
    for (const d of docs) {
      if (d.parseError !== null) {
        const issue = new DocumentIssue();
        issue.setDocumentIndex(d.index);
        issue.setMessage(d.parseError);
        issues.push(issue);
        continue;
      }
      if (!looksLikeResource(d.data)) continue;
      const podSpec = getPodSpec(d.data);
      if (!podSpec) continue;
      const ref = toRefFields(d.data);
      for (const entry of listContainers(podSpec)) {
        const image = entry.container.image;
        if (typeof image !== 'string' || image === '') continue;
        const ci = new ContainerImage();
        ci.setResource(refMessage(ref));
        ci.setContainerName(entry.name);
        ci.setImage(image);
        ci.setContainerKind(entry.containerKind);
        images.push(ci);
      }
    }
    out.setImagesList(images);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting images'));
    return out;
  }
}
