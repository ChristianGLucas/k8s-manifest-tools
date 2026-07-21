// package: christiangeorgelucas.k8s_manifest_tools
// file: messages.proto

import * as jspb from "google-protobuf";

export class Manifest extends jspb.Message {
  getYaml(): string;
  setYaml(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): Manifest.AsObject;
  static toObject(includeInstance: boolean, msg: Manifest): Manifest.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: Manifest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): Manifest;
  static deserializeBinaryFromReader(message: Manifest, reader: jspb.BinaryReader): Manifest;
}

export namespace Manifest {
  export type AsObject = {
    yaml: string,
  }
}

export class ResourceFilterRequest extends jspb.Message {
  getYaml(): string;
  setYaml(value: string): void;

  getKind(): string;
  setKind(value: string): void;

  getName(): string;
  setName(value: string): void;

  getNamespace(): string;
  setNamespace(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ResourceFilterRequest.AsObject;
  static toObject(includeInstance: boolean, msg: ResourceFilterRequest): ResourceFilterRequest.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ResourceFilterRequest, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ResourceFilterRequest;
  static deserializeBinaryFromReader(message: ResourceFilterRequest, reader: jspb.BinaryReader): ResourceFilterRequest;
}

export namespace ResourceFilterRequest {
  export type AsObject = {
    yaml: string,
    kind: string,
    name: string,
    namespace: string,
  }
}

export class ResourceRef extends jspb.Message {
  getApiVersion(): string;
  setApiVersion(value: string): void;

  getKind(): string;
  setKind(value: string): void;

  getName(): string;
  setName(value: string): void;

  getNamespace(): string;
  setNamespace(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ResourceRef.AsObject;
  static toObject(includeInstance: boolean, msg: ResourceRef): ResourceRef.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ResourceRef, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ResourceRef;
  static deserializeBinaryFromReader(message: ResourceRef, reader: jspb.BinaryReader): ResourceRef;
}

export namespace ResourceRef {
  export type AsObject = {
    apiVersion: string,
    kind: string,
    name: string,
    namespace: string,
  }
}

export class DocumentIssue extends jspb.Message {
  getDocumentIndex(): number;
  setDocumentIndex(value: number): void;

  getMessage(): string;
  setMessage(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DocumentIssue.AsObject;
  static toObject(includeInstance: boolean, msg: DocumentIssue): DocumentIssue.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: DocumentIssue, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DocumentIssue;
  static deserializeBinaryFromReader(message: DocumentIssue, reader: jspb.BinaryReader): DocumentIssue;
}

export namespace DocumentIssue {
  export type AsObject = {
    documentIndex: number,
    message: string,
  }
}

export class KeyValue extends jspb.Message {
  getKey(): string;
  setKey(value: string): void;

  getValue(): string;
  setValue(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): KeyValue.AsObject;
  static toObject(includeInstance: boolean, msg: KeyValue): KeyValue.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: KeyValue, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): KeyValue;
  static deserializeBinaryFromReader(message: KeyValue, reader: jspb.BinaryReader): KeyValue;
}

export namespace KeyValue {
  export type AsObject = {
    key: string,
    value: string,
  }
}

export class ManifestDocument extends jspb.Message {
  getIndex(): number;
  setIndex(value: number): void;

  getYaml(): string;
  setYaml(value: string): void;

  getParsed(): boolean;
  setParsed(value: boolean): void;

  getParseError(): string;
  setParseError(value: string): void;

  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ManifestDocument.AsObject;
  static toObject(includeInstance: boolean, msg: ManifestDocument): ManifestDocument.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ManifestDocument, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ManifestDocument;
  static deserializeBinaryFromReader(message: ManifestDocument, reader: jspb.BinaryReader): ManifestDocument;
}

export namespace ManifestDocument {
  export type AsObject = {
    index: number,
    yaml: string,
    parsed: boolean,
    parseError: string,
    resource?: ResourceRef.AsObject,
  }
}

export class SplitManifestResult extends jspb.Message {
  clearDocumentsList(): void;
  getDocumentsList(): Array<ManifestDocument>;
  setDocumentsList(value: Array<ManifestDocument>): void;
  addDocuments(value?: ManifestDocument, index?: number): ManifestDocument;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): SplitManifestResult.AsObject;
  static toObject(includeInstance: boolean, msg: SplitManifestResult): SplitManifestResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: SplitManifestResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): SplitManifestResult;
  static deserializeBinaryFromReader(message: SplitManifestResult, reader: jspb.BinaryReader): SplitManifestResult;
}

export namespace SplitManifestResult {
  export type AsObject = {
    documentsList: Array<ManifestDocument.AsObject>,
    error: string,
  }
}

export class ListResourcesResult extends jspb.Message {
  clearResourcesList(): void;
  getResourcesList(): Array<ResourceRef>;
  setResourcesList(value: Array<ResourceRef>): void;
  addResources(value?: ResourceRef, index?: number): ResourceRef;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ListResourcesResult.AsObject;
  static toObject(includeInstance: boolean, msg: ListResourcesResult): ListResourcesResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ListResourcesResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ListResourcesResult;
  static deserializeBinaryFromReader(message: ListResourcesResult, reader: jspb.BinaryReader): ListResourcesResult;
}

export namespace ListResourcesResult {
  export type AsObject = {
    resourcesList: Array<ResourceRef.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class GetResourceResult extends jspb.Message {
  getFound(): boolean;
  setFound(value: boolean): void;

  getYaml(): string;
  setYaml(value: string): void;

  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getAmbiguous(): boolean;
  setAmbiguous(value: boolean): void;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): GetResourceResult.AsObject;
  static toObject(includeInstance: boolean, msg: GetResourceResult): GetResourceResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: GetResourceResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): GetResourceResult;
  static deserializeBinaryFromReader(message: GetResourceResult, reader: jspb.BinaryReader): GetResourceResult;
}

export namespace GetResourceResult {
  export type AsObject = {
    found: boolean,
    yaml: string,
    resource?: ResourceRef.AsObject,
    ambiguous: boolean,
    error: string,
  }
}

export class ContainerImage extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getContainerName(): string;
  setContainerName(value: string): void;

  getImage(): string;
  setImage(value: string): void;

  getContainerKind(): string;
  setContainerKind(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ContainerImage.AsObject;
  static toObject(includeInstance: boolean, msg: ContainerImage): ContainerImage.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ContainerImage, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ContainerImage;
  static deserializeBinaryFromReader(message: ContainerImage, reader: jspb.BinaryReader): ContainerImage;
}

export namespace ContainerImage {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    containerName: string,
    image: string,
    containerKind: string,
  }
}

export class ExtractImagesResult extends jspb.Message {
  clearImagesList(): void;
  getImagesList(): Array<ContainerImage>;
  setImagesList(value: Array<ContainerImage>): void;
  addImages(value?: ContainerImage, index?: number): ContainerImage;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractImagesResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractImagesResult): ExtractImagesResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractImagesResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractImagesResult;
  static deserializeBinaryFromReader(message: ExtractImagesResult, reader: jspb.BinaryReader): ExtractImagesResult;
}

export namespace ExtractImagesResult {
  export type AsObject = {
    imagesList: Array<ContainerImage.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ExtractNamespacesResult extends jspb.Message {
  clearNamespacesList(): void;
  getNamespacesList(): Array<string>;
  setNamespacesList(value: Array<string>): void;
  addNamespaces(value: string, index?: number): string;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractNamespacesResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractNamespacesResult): ExtractNamespacesResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractNamespacesResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractNamespacesResult;
  static deserializeBinaryFromReader(message: ExtractNamespacesResult, reader: jspb.BinaryReader): ExtractNamespacesResult;
}

export namespace ExtractNamespacesResult {
  export type AsObject = {
    namespacesList: Array<string>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ResourceLabels extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  clearLabelsList(): void;
  getLabelsList(): Array<KeyValue>;
  setLabelsList(value: Array<KeyValue>): void;
  addLabels(value?: KeyValue, index?: number): KeyValue;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ResourceLabels.AsObject;
  static toObject(includeInstance: boolean, msg: ResourceLabels): ResourceLabels.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ResourceLabels, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ResourceLabels;
  static deserializeBinaryFromReader(message: ResourceLabels, reader: jspb.BinaryReader): ResourceLabels;
}

export namespace ResourceLabels {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    labelsList: Array<KeyValue.AsObject>,
  }
}

export class ExtractLabelsResult extends jspb.Message {
  clearResourcesList(): void;
  getResourcesList(): Array<ResourceLabels>;
  setResourcesList(value: Array<ResourceLabels>): void;
  addResources(value?: ResourceLabels, index?: number): ResourceLabels;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractLabelsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractLabelsResult): ExtractLabelsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractLabelsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractLabelsResult;
  static deserializeBinaryFromReader(message: ExtractLabelsResult, reader: jspb.BinaryReader): ExtractLabelsResult;
}

export namespace ExtractLabelsResult {
  export type AsObject = {
    resourcesList: Array<ResourceLabels.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ResourceAnnotations extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  clearAnnotationsList(): void;
  getAnnotationsList(): Array<KeyValue>;
  setAnnotationsList(value: Array<KeyValue>): void;
  addAnnotations(value?: KeyValue, index?: number): KeyValue;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ResourceAnnotations.AsObject;
  static toObject(includeInstance: boolean, msg: ResourceAnnotations): ResourceAnnotations.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ResourceAnnotations, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ResourceAnnotations;
  static deserializeBinaryFromReader(message: ResourceAnnotations, reader: jspb.BinaryReader): ResourceAnnotations;
}

export namespace ResourceAnnotations {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    annotationsList: Array<KeyValue.AsObject>,
  }
}

export class ExtractAnnotationsResult extends jspb.Message {
  clearResourcesList(): void;
  getResourcesList(): Array<ResourceAnnotations>;
  setResourcesList(value: Array<ResourceAnnotations>): void;
  addResources(value?: ResourceAnnotations, index?: number): ResourceAnnotations;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractAnnotationsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractAnnotationsResult): ExtractAnnotationsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractAnnotationsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractAnnotationsResult;
  static deserializeBinaryFromReader(message: ExtractAnnotationsResult, reader: jspb.BinaryReader): ExtractAnnotationsResult;
}

export namespace ExtractAnnotationsResult {
  export type AsObject = {
    resourcesList: Array<ResourceAnnotations.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class MatchExpression extends jspb.Message {
  getKey(): string;
  setKey(value: string): void;

  getOperator(): string;
  setOperator(value: string): void;

  clearValuesList(): void;
  getValuesList(): Array<string>;
  setValuesList(value: Array<string>): void;
  addValues(value: string, index?: number): string;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): MatchExpression.AsObject;
  static toObject(includeInstance: boolean, msg: MatchExpression): MatchExpression.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: MatchExpression, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): MatchExpression;
  static deserializeBinaryFromReader(message: MatchExpression, reader: jspb.BinaryReader): MatchExpression;
}

export namespace MatchExpression {
  export type AsObject = {
    key: string,
    operator: string,
    valuesList: Array<string>,
  }
}

export class ResourceSelector extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getSelectorPath(): string;
  setSelectorPath(value: string): void;

  clearMatchLabelsList(): void;
  getMatchLabelsList(): Array<KeyValue>;
  setMatchLabelsList(value: Array<KeyValue>): void;
  addMatchLabels(value?: KeyValue, index?: number): KeyValue;

  clearMatchExpressionsList(): void;
  getMatchExpressionsList(): Array<MatchExpression>;
  setMatchExpressionsList(value: Array<MatchExpression>): void;
  addMatchExpressions(value?: MatchExpression, index?: number): MatchExpression;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ResourceSelector.AsObject;
  static toObject(includeInstance: boolean, msg: ResourceSelector): ResourceSelector.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ResourceSelector, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ResourceSelector;
  static deserializeBinaryFromReader(message: ResourceSelector, reader: jspb.BinaryReader): ResourceSelector;
}

export namespace ResourceSelector {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    selectorPath: string,
    matchLabelsList: Array<KeyValue.AsObject>,
    matchExpressionsList: Array<MatchExpression.AsObject>,
  }
}

export class ExtractSelectorsResult extends jspb.Message {
  clearSelectorsList(): void;
  getSelectorsList(): Array<ResourceSelector>;
  setSelectorsList(value: Array<ResourceSelector>): void;
  addSelectors(value?: ResourceSelector, index?: number): ResourceSelector;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractSelectorsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractSelectorsResult): ExtractSelectorsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractSelectorsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractSelectorsResult;
  static deserializeBinaryFromReader(message: ExtractSelectorsResult, reader: jspb.BinaryReader): ExtractSelectorsResult;
}

export namespace ExtractSelectorsResult {
  export type AsObject = {
    selectorsList: Array<ResourceSelector.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ContainerPortInfo extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getContainerName(): string;
  setContainerName(value: string): void;

  getPortName(): string;
  setPortName(value: string): void;

  getContainerPort(): number;
  setContainerPort(value: number): void;

  getHostPort(): number;
  setHostPort(value: number): void;

  getHostPortSpecified(): boolean;
  setHostPortSpecified(value: boolean): void;

  getProtocol(): string;
  setProtocol(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ContainerPortInfo.AsObject;
  static toObject(includeInstance: boolean, msg: ContainerPortInfo): ContainerPortInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ContainerPortInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ContainerPortInfo;
  static deserializeBinaryFromReader(message: ContainerPortInfo, reader: jspb.BinaryReader): ContainerPortInfo;
}

export namespace ContainerPortInfo {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    containerName: string,
    portName: string,
    containerPort: number,
    hostPort: number,
    hostPortSpecified: boolean,
    protocol: string,
  }
}

export class ServicePortInfo extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getPortName(): string;
  setPortName(value: string): void;

  getPort(): number;
  setPort(value: number): void;

  getTargetPort(): string;
  setTargetPort(value: string): void;

  getNodePort(): number;
  setNodePort(value: number): void;

  getNodePortSpecified(): boolean;
  setNodePortSpecified(value: boolean): void;

  getProtocol(): string;
  setProtocol(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ServicePortInfo.AsObject;
  static toObject(includeInstance: boolean, msg: ServicePortInfo): ServicePortInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ServicePortInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ServicePortInfo;
  static deserializeBinaryFromReader(message: ServicePortInfo, reader: jspb.BinaryReader): ServicePortInfo;
}

export namespace ServicePortInfo {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    portName: string,
    port: number,
    targetPort: string,
    nodePort: number,
    nodePortSpecified: boolean,
    protocol: string,
  }
}

export class ExtractPortsResult extends jspb.Message {
  clearContainerPortsList(): void;
  getContainerPortsList(): Array<ContainerPortInfo>;
  setContainerPortsList(value: Array<ContainerPortInfo>): void;
  addContainerPorts(value?: ContainerPortInfo, index?: number): ContainerPortInfo;

  clearServicePortsList(): void;
  getServicePortsList(): Array<ServicePortInfo>;
  setServicePortsList(value: Array<ServicePortInfo>): void;
  addServicePorts(value?: ServicePortInfo, index?: number): ServicePortInfo;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractPortsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractPortsResult): ExtractPortsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractPortsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractPortsResult;
  static deserializeBinaryFromReader(message: ExtractPortsResult, reader: jspb.BinaryReader): ExtractPortsResult;
}

export namespace ExtractPortsResult {
  export type AsObject = {
    containerPortsList: Array<ContainerPortInfo.AsObject>,
    servicePortsList: Array<ServicePortInfo.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class EnvVarInfo extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getContainerName(): string;
  setContainerName(value: string): void;

  getInitContainer(): boolean;
  setInitContainer(value: boolean): void;

  getName(): string;
  setName(value: string): void;

  getValue(): string;
  setValue(value: string): void;

  getValueFrom(): string;
  setValueFrom(value: string): void;

  getFromEnvFrom(): boolean;
  setFromEnvFrom(value: boolean): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): EnvVarInfo.AsObject;
  static toObject(includeInstance: boolean, msg: EnvVarInfo): EnvVarInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: EnvVarInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): EnvVarInfo;
  static deserializeBinaryFromReader(message: EnvVarInfo, reader: jspb.BinaryReader): EnvVarInfo;
}

export namespace EnvVarInfo {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    containerName: string,
    initContainer: boolean,
    name: string,
    value: string,
    valueFrom: string,
    fromEnvFrom: boolean,
  }
}

export class ExtractEnvVarsResult extends jspb.Message {
  clearEnvVarsList(): void;
  getEnvVarsList(): Array<EnvVarInfo>;
  setEnvVarsList(value: Array<EnvVarInfo>): void;
  addEnvVars(value?: EnvVarInfo, index?: number): EnvVarInfo;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractEnvVarsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractEnvVarsResult): ExtractEnvVarsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractEnvVarsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractEnvVarsResult;
  static deserializeBinaryFromReader(message: ExtractEnvVarsResult, reader: jspb.BinaryReader): ExtractEnvVarsResult;
}

export namespace ExtractEnvVarsResult {
  export type AsObject = {
    envVarsList: Array<EnvVarInfo.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ContainerResources extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getContainerName(): string;
  setContainerName(value: string): void;

  getInitContainer(): boolean;
  setInitContainer(value: boolean): void;

  getCpuRequest(): string;
  setCpuRequest(value: string): void;

  getMemoryRequest(): string;
  setMemoryRequest(value: string): void;

  getCpuLimit(): string;
  setCpuLimit(value: string): void;

  getMemoryLimit(): string;
  setMemoryLimit(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ContainerResources.AsObject;
  static toObject(includeInstance: boolean, msg: ContainerResources): ContainerResources.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ContainerResources, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ContainerResources;
  static deserializeBinaryFromReader(message: ContainerResources, reader: jspb.BinaryReader): ContainerResources;
}

export namespace ContainerResources {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    containerName: string,
    initContainer: boolean,
    cpuRequest: string,
    memoryRequest: string,
    cpuLimit: string,
    memoryLimit: string,
  }
}

export class ExtractResourceLimitsResult extends jspb.Message {
  clearContainersList(): void;
  getContainersList(): Array<ContainerResources>;
  setContainersList(value: Array<ContainerResources>): void;
  addContainers(value?: ContainerResources, index?: number): ContainerResources;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractResourceLimitsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractResourceLimitsResult): ExtractResourceLimitsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractResourceLimitsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractResourceLimitsResult;
  static deserializeBinaryFromReader(message: ExtractResourceLimitsResult, reader: jspb.BinaryReader): ExtractResourceLimitsResult;
}

export namespace ExtractResourceLimitsResult {
  export type AsObject = {
    containersList: Array<ContainerResources.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class VolumeInfo extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getName(): string;
  setName(value: string): void;

  getVolumeType(): string;
  setVolumeType(value: string): void;

  getSourceRef(): string;
  setSourceRef(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): VolumeInfo.AsObject;
  static toObject(includeInstance: boolean, msg: VolumeInfo): VolumeInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: VolumeInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): VolumeInfo;
  static deserializeBinaryFromReader(message: VolumeInfo, reader: jspb.BinaryReader): VolumeInfo;
}

export namespace VolumeInfo {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    name: string,
    volumeType: string,
    sourceRef: string,
  }
}

export class VolumeMountInfo extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getContainerName(): string;
  setContainerName(value: string): void;

  getInitContainer(): boolean;
  setInitContainer(value: boolean): void;

  getVolumeName(): string;
  setVolumeName(value: string): void;

  getMountPath(): string;
  setMountPath(value: string): void;

  getReadOnly(): boolean;
  setReadOnly(value: boolean): void;

  getSubPath(): string;
  setSubPath(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): VolumeMountInfo.AsObject;
  static toObject(includeInstance: boolean, msg: VolumeMountInfo): VolumeMountInfo.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: VolumeMountInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): VolumeMountInfo;
  static deserializeBinaryFromReader(message: VolumeMountInfo, reader: jspb.BinaryReader): VolumeMountInfo;
}

export namespace VolumeMountInfo {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    containerName: string,
    initContainer: boolean,
    volumeName: string,
    mountPath: string,
    readOnly: boolean,
    subPath: string,
  }
}

export class ExtractVolumesResult extends jspb.Message {
  clearVolumesList(): void;
  getVolumesList(): Array<VolumeInfo>;
  setVolumesList(value: Array<VolumeInfo>): void;
  addVolumes(value?: VolumeInfo, index?: number): VolumeInfo;

  clearVolumeMountsList(): void;
  getVolumeMountsList(): Array<VolumeMountInfo>;
  setVolumeMountsList(value: Array<VolumeMountInfo>): void;
  addVolumeMounts(value?: VolumeMountInfo, index?: number): VolumeMountInfo;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractVolumesResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractVolumesResult): ExtractVolumesResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractVolumesResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractVolumesResult;
  static deserializeBinaryFromReader(message: ExtractVolumesResult, reader: jspb.BinaryReader): ExtractVolumesResult;
}

export namespace ExtractVolumesResult {
  export type AsObject = {
    volumesList: Array<VolumeInfo.AsObject>,
    volumeMountsList: Array<VolumeMountInfo.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ServiceAccountRef extends jspb.Message {
  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getServiceAccountName(): string;
  setServiceAccountName(value: string): void;

  getAutomountServiceAccountToken(): boolean;
  setAutomountServiceAccountToken(value: boolean): void;

  getAutomountSpecified(): boolean;
  setAutomountSpecified(value: boolean): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ServiceAccountRef.AsObject;
  static toObject(includeInstance: boolean, msg: ServiceAccountRef): ServiceAccountRef.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ServiceAccountRef, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ServiceAccountRef;
  static deserializeBinaryFromReader(message: ServiceAccountRef, reader: jspb.BinaryReader): ServiceAccountRef;
}

export namespace ServiceAccountRef {
  export type AsObject = {
    resource?: ResourceRef.AsObject,
    serviceAccountName: string,
    automountServiceAccountToken: boolean,
    automountSpecified: boolean,
  }
}

export class ExtractServiceAccountsResult extends jspb.Message {
  clearRefsList(): void;
  getRefsList(): Array<ServiceAccountRef>;
  setRefsList(value: Array<ServiceAccountRef>): void;
  addRefs(value?: ServiceAccountRef, index?: number): ServiceAccountRef;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ExtractServiceAccountsResult.AsObject;
  static toObject(includeInstance: boolean, msg: ExtractServiceAccountsResult): ExtractServiceAccountsResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ExtractServiceAccountsResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ExtractServiceAccountsResult;
  static deserializeBinaryFromReader(message: ExtractServiceAccountsResult, reader: jspb.BinaryReader): ExtractServiceAccountsResult;
}

export namespace ExtractServiceAccountsResult {
  export type AsObject = {
    refsList: Array<ServiceAccountRef.AsObject>,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class DetectWorkloadKindResult extends jspb.Message {
  getFound(): boolean;
  setFound(value: boolean): void;

  hasResource(): boolean;
  clearResource(): void;
  getResource(): ResourceRef | undefined;
  setResource(value?: ResourceRef): void;

  getIsWorkload(): boolean;
  setIsWorkload(value: boolean): void;

  getWorkloadCategory(): string;
  setWorkloadCategory(value: string): void;

  getReplicas(): number;
  setReplicas(value: number): void;

  getReplicasSpecified(): boolean;
  setReplicasSpecified(value: boolean): void;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): DetectWorkloadKindResult.AsObject;
  static toObject(includeInstance: boolean, msg: DetectWorkloadKindResult): DetectWorkloadKindResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: DetectWorkloadKindResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): DetectWorkloadKindResult;
  static deserializeBinaryFromReader(message: DetectWorkloadKindResult, reader: jspb.BinaryReader): DetectWorkloadKindResult;
}

export namespace DetectWorkloadKindResult {
  export type AsObject = {
    found: boolean,
    resource?: ResourceRef.AsObject,
    isWorkload: boolean,
    workloadCategory: string,
    replicas: number,
    replicasSpecified: boolean,
    error: string,
  }
}

export class KindCount extends jspb.Message {
  getKind(): string;
  setKind(value: string): void;

  getCount(): number;
  setCount(value: number): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): KindCount.AsObject;
  static toObject(includeInstance: boolean, msg: KindCount): KindCount.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: KindCount, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): KindCount;
  static deserializeBinaryFromReader(message: KindCount, reader: jspb.BinaryReader): KindCount;
}

export namespace KindCount {
  export type AsObject = {
    kind: string,
    count: number,
  }
}

export class CountResourcesByKindResult extends jspb.Message {
  clearCountsList(): void;
  getCountsList(): Array<KindCount>;
  setCountsList(value: Array<KindCount>): void;
  addCounts(value?: KindCount, index?: number): KindCount;

  getTotal(): number;
  setTotal(value: number): void;

  clearIssuesList(): void;
  getIssuesList(): Array<DocumentIssue>;
  setIssuesList(value: Array<DocumentIssue>): void;
  addIssues(value?: DocumentIssue, index?: number): DocumentIssue;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): CountResourcesByKindResult.AsObject;
  static toObject(includeInstance: boolean, msg: CountResourcesByKindResult): CountResourcesByKindResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: CountResourcesByKindResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): CountResourcesByKindResult;
  static deserializeBinaryFromReader(message: CountResourcesByKindResult, reader: jspb.BinaryReader): CountResourcesByKindResult;
}

export namespace CountResourcesByKindResult {
  export type AsObject = {
    countsList: Array<KindCount.AsObject>,
    total: number,
    issuesList: Array<DocumentIssue.AsObject>,
    error: string,
  }
}

export class ValidateManifestResult extends jspb.Message {
  getValid(): boolean;
  setValid(value: boolean): void;

  clearViolationsList(): void;
  getViolationsList(): Array<DocumentIssue>;
  setViolationsList(value: Array<DocumentIssue>): void;
  addViolations(value?: DocumentIssue, index?: number): DocumentIssue;

  getDocumentCount(): number;
  setDocumentCount(value: number): void;

  getError(): string;
  setError(value: string): void;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ValidateManifestResult.AsObject;
  static toObject(includeInstance: boolean, msg: ValidateManifestResult): ValidateManifestResult.AsObject;
  static extensions: {[key: number]: jspb.ExtensionFieldInfo<jspb.Message>};
  static extensionsBinary: {[key: number]: jspb.ExtensionFieldBinaryInfo<jspb.Message>};
  static serializeBinaryToWriter(message: ValidateManifestResult, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ValidateManifestResult;
  static deserializeBinaryFromReader(message: ValidateManifestResult, reader: jspb.BinaryReader): ValidateManifestResult;
}

export namespace ValidateManifestResult {
  export type AsObject = {
    valid: boolean,
    violationsList: Array<DocumentIssue.AsObject>,
    documentCount: number,
    error: string,
  }
}

