import { Manifest, ExtractEnvVarsResult, EnvVarInfo, DocumentIssue, ResourceRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import {
  parseManifest,
  toRefFields,
  looksLikeResource,
  getPodSpec,
  listContainers,
  isPlainObject,
  asArray,
  asString,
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

/** Describes an env[].valueFrom source as the flat text this node reports
 * in EnvVarInfo.value_from, e.g. "secretKeyRef:db-creds.PASSWORD". Returns
 * '' when valueFrom is absent or an unrecognized shape. */
function describeValueFrom(valueFrom: unknown): string {
  if (!isPlainObject(valueFrom)) return '';
  if (isPlainObject(valueFrom.configMapKeyRef)) {
    return `configMapKeyRef:${asString(valueFrom.configMapKeyRef.name)}.${asString(valueFrom.configMapKeyRef.key)}`;
  }
  if (isPlainObject(valueFrom.secretKeyRef)) {
    return `secretKeyRef:${asString(valueFrom.secretKeyRef.name)}.${asString(valueFrom.secretKeyRef.key)}`;
  }
  if (isPlainObject(valueFrom.fieldRef)) {
    return `fieldRef:${asString(valueFrom.fieldRef.fieldPath)}`;
  }
  if (isPlainObject(valueFrom.resourceFieldRef)) {
    return `resourceFieldRef:${asString(valueFrom.resourceFieldRef.resource)}`;
  }
  return '';
}

/**
 * Extract every environment variable declared on every container across a
 * manifest — literal env[] entries (name + value), env[] entries sourced
 * from valueFrom (configMapKeyRef/secretKeyRef/fieldRef/resourceFieldRef,
 * reported as a flat "kind:source.key" description in value_from with name
 * empty of any secret VALUE), and envFrom[] bulk imports (one entry per
 * envFrom source with name empty and from_env_from true, since envFrom
 * imports every key from the referenced ConfigMap/Secret rather than
 * naming one variable). Secret VALUES are never read or reproduced — only
 * the reference is reported.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractEnvVars(ax: AxiomContext, input: Manifest): ExtractEnvVarsResult {
  const out = new ExtractEnvVarsResult();
  try {
    const docs = parseManifest(input.getYaml());
    const envVars: EnvVarInfo[] = [];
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
        for (const e of asArray(entry.container.env)) {
          if (!isPlainObject(e)) continue;
          const info = new EnvVarInfo();
          info.setResource(refMessage(ref));
          info.setContainerName(entry.name);
          info.setInitContainer(entry.initContainer);
          info.setName(asString(e.name));
          if (e.valueFrom !== undefined) {
            info.setValueFrom(describeValueFrom(e.valueFrom));
          } else {
            info.setValue(asString(e.value));
          }
          envVars.push(info);
        }
        for (const ef of asArray(entry.container.envFrom)) {
          if (!isPlainObject(ef)) continue;
          let source = '';
          if (isPlainObject(ef.configMapRef)) {
            source = `envFrom.configMapRef:${asString(ef.configMapRef.name)}`;
          } else if (isPlainObject(ef.secretRef)) {
            source = `envFrom.secretRef:${asString(ef.secretRef.name)}`;
          } else {
            continue;
          }
          const info = new EnvVarInfo();
          info.setResource(refMessage(ref));
          info.setContainerName(entry.name);
          info.setInitContainer(entry.initContainer);
          info.setValueFrom(source);
          info.setFromEnvFrom(true);
          envVars.push(info);
        }
      }
    }
    out.setEnvVarsList(envVars);
    out.setIssuesList(issues);
    return out;
  } catch (e) {
    out.setError(e instanceof BoundsError ? e.message : errorMessage(e, 'extracting env vars'));
    return out;
  }
}
