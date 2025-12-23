declare module 'node-amf3' {
  export function deserialize(buffer: Buffer): any;
  export function serialize(data: any): Buffer;
}