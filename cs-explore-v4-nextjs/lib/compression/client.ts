import pako from 'pako';

export function compressString(input: string): string {
  const compressed = pako.deflate(input);
  return String.fromCharCode(...compressed);
}

export function decompressString(binary: string): string {
  const byteArray = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    byteArray[i] = binary.charCodeAt(i);
  }
  return pako.inflate(byteArray, { to: 'string' });
}
