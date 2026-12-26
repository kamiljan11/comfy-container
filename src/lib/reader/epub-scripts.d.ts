// What the tests use of the plain JavaScript that builds and checks the EPUB files.
declare module "*/epub/grey.mjs" {
  interface Entry {
    name: string;
    data: Buffer;
  }
  export function contrast(a: string, b: string): number;
  export function greyFaults(data: Buffer, name: string): Promise<string[]>;
  export function entries(file: string): Entry[];
  export function pictures(file: string): Entry[];
}
declare module "*/epub/pictures.mjs" {
  export const SIGN_GREY: string;
  export function forGrey(svg: string): string;
  export function photo(file: string | Buffer, id: string): Promise<Buffer>;
  export function signPicture(svg: string): Promise<Buffer>;
}
declare module "*/epub/zip.mjs" {
  export function zip(files: { name: string; data: Buffer | string }[]): Buffer;
}
declare module "*/picture-mark.mjs" {
  export function pictureMark(): string;
}
