import pako from 'pako';

export function compressString(input: string): string {
  const compressed = pako.deflate(input);
  return Buffer.from(compressed).toString('binary');
}

export function decompressString(binary: string): string {
  const buffer = Buffer.from(binary, 'binary');
  const decompressed = pako.inflate(buffer, { to: 'string' });
  return decompressed;
}
