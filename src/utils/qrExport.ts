import QRCode from 'qrcode';

export type QrColorStyle = 'black' | 'white';
export type QrBgStyle = 'solid' | 'transparent';

export interface QrRenderOptions {
  colorStyle: QrColorStyle;
  bgStyle: QrBgStyle;
  width?: number;
  margin?: number;
}

/**
 * Generates a high-resolution PNG Data URL for a QR code.
 * Supports Black or White modules on either a solid contrast background
 * or a true alpha-transparent background (#00000000) for card/print overlays.
 */
export async function generateStyledQrDataUrl(
  content: string,
  options: QrRenderOptions
): Promise<string> {
  const { colorStyle, bgStyle, width = 1024, margin = 2 } = options;

  const darkHex = colorStyle === 'white' ? '#FFFFFFFF' : '#000000FF';
  const lightHex =
    bgStyle === 'transparent'
      ? '#00000000'
      : colorStyle === 'white'
        ? '#000000FF'
        : '#FFFFFFFF';

  return QRCode.toDataURL(content, {
    width,
    margin,
    errorCorrectionLevel: 'Q',
    color: {
      dark: darkHex,
      light: lightHex,
    },
  });
}

/**
 * Converts a base64 Data URL (e.g. image/png) into raw Uint8Array bytes.
 */
function dataUrlToBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Triggers a browser download for a Data URL.
 */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Standard IEEE 802.3 CRC32 table for ZIP archive entries.
 */
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export interface ZipFileEntry {
  name: string;
  data: Uint8Array;
}

/**
 * Packages multiple files into a standards-compliant uncompressed ZIP (method 0) Blob.
 * PNG files are already zlib-compressed, so Store (method 0) produces fast, zero-overhead archives.
 */
export function buildZipBlob(entries: ZipFileEntry[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const checksum = crc32(data);
    const size = data.length;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression method: 0 (Store)
    lv.setUint16(10, 0, true); // Last mod file time
    lv.setUint16(12, 0, true); // Last mod file date
    lv.setUint32(14, checksum, true); // CRC-32
    lv.setUint32(18, size, true); // Compressed size
    lv.setUint32(22, size, true); // Uncompressed size
    lv.setUint16(26, nameBytes.length, true); // File name length
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central directory file header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central file header signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed to extract
    cv.setUint16(8, 0x0800, true); // UTF-8 filename flag
    cv.setUint16(10, 0, true); // Compression method: 0 (Store)
    cv.setUint16(12, 0, true); // Last mod file time
    cv.setUint16(14, 0, true); // Last mod file date
    cv.setUint32(16, checksum, true); // CRC-32
    cv.setUint32(20, size, true); // Compressed size
    cv.setUint32(24, size, true); // Uncompressed size
    cv.setUint16(28, nameBytes.length, true); // File name length
    cv.setUint16(30, 0, true); // Extra field length
    cv.setUint16(32, 0, true); // File comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal file attributes
    cv.setUint32(38, 0, true); // External file attributes
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDirSize = centralParts.reduce((acc, part) => acc + part.length, 0);

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // EOCD signature
  ev.setUint16(4, 0, true); // Number of this disk
  ev.setUint16(6, 0, true); // Disk where central directory starts
  ev.setUint16(8, entries.length, true); // Entries on this disk
  ev.setUint16(10, entries.length, true); // Total entries
  ev.setUint32(12, centralDirSize, true); // Size of central directory
  ev.setUint32(16, offset, true); // Offset of start of central directory
  ev.setUint16(20, 0, true); // ZIP file comment length

  const blobParts: BlobPart[] = [
    ...localParts.map((part) => part.buffer as ArrayBuffer),
    ...centralParts.map((part) => part.buffer as ArrayBuffer),
    eocd.buffer as ArrayBuffer,
  ];

  return new Blob(blobParts, { type: 'application/zip' });
}

/**
 * Generates separate high-resolution transparent PNGs for a batch of NFC cards
 * and downloads them cleanly inside a single ZIP archive.
 */
export async function downloadBatchTransparentPngZip(
  items: { cardUid: string; url: string }[],
  colorStyle: QrColorStyle,
  zipFilename: string
): Promise<void> {
  const entries: ZipFileEntry[] = await Promise.all(
    items.map(async (item) => {
      const dataUrl = await generateStyledQrDataUrl(item.url, {
        colorStyle,
        bgStyle: 'transparent',
        width: 1024,
        margin: 2,
      });
      return {
        name: `${item.cardUid}-qr-${colorStyle}-transparent.png`,
        data: dataUrlToBytes(dataUrl),
      };
    })
  );

  const zipBlob = buildZipBlob(entries);
  const blobUrl = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = zipFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
}
