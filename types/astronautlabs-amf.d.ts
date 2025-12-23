declare module '@astronautlabs/amf' {
  export class AMF {
    deserialize(buffer: Buffer): any;
    serialize(data: any): Buffer;
  }
}