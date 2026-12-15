const encoder = new TextEncoder();
const table = Uint32Array.from({
  length: 256
}, (_, i) => {
  for (let bit = 0; bit < 8; bit++) i = i & 1 ? i >>> 1 ^ 0xedb88320 : i >>> 1;
  return i;
});
function crc32(data) {
  let checksum = 0xffffffff;
  for (const byte of data) checksum = table[(checksum ^ byte) & 255] ^ checksum >>> 8;
  return (checksum ^ 0xffffffff) >>> 0;
}
export function createZip(files) {
  // Store each file without compression, followed by the ZIP central directory.
  const chunks = [];
  const directories = [];
  let offset = 0;
  let size = 0;
  for (const [path, body] of Object.entries(files)) {
    const name = encoder.encode(path);
    const data = encoder.encode(body);
    const checksum = crc32(data);
    const entry = new Uint8Array(30 + name.length);
    const entryView = new DataView(entry.buffer);
    entryView.setUint32(0, 0x04034b50, true);
    entryView.setUint16(4, 20, true);
    entryView.setUint16(12, 33, true);
    entryView.setUint32(14, checksum, true);
    entryView.setUint32(18, data.length, true);
    entryView.setUint32(22, data.length, true);
    entryView.setUint16(26, name.length, true);
    entry.set(name, 30);
    const directory = new Uint8Array(46 + name.length);
    const directoryView = new DataView(directory.buffer);
    directoryView.setUint32(0, 0x02014b50, true);
    directoryView.setUint16(4, 20, true);
    directory.set(entry.subarray(4, 30), 6);
    directoryView.setUint32(42, offset, true);
    directory.set(name, 46);
    chunks.push(entry, data);
    directories.push(directory);
    offset += entry.length + data.length;
    size += directory.length;
  }
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, directories.length, true);
  endView.setUint16(10, directories.length, true);
  endView.setUint32(12, size, true);
  endView.setUint32(16, offset, true);
  const output = new Uint8Array(offset + size + end.length);
  let position = 0;
  for (const part of [...chunks, ...directories, end]) {
    output.set(part, position);
    position += part.length;
  }
  return output;
}
