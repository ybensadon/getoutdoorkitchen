import fs from "node:fs";

/**
 * Minimal MaxMind DB (.mmdb) reader that never loads the file into memory.
 *
 * Node has no mmap, and the usual readers (maxmind, mmdb-lib) read the whole file into a Buffer: about 125 MB
 * of RSS for the DB-IP City Lite file, a quarter of the 512 MB web instance. This reader keeps the file on disk
 * and reads only the bytes a lookup touches with positional reads (pread), through a small LRU of 4 KB blocks
 * (64 blocks = 256 KB by default). The kernel's page cache does the rest, and it is reclaimable, unlike heap or
 * Buffer memory. A lookup is about 30 tree nodes plus one record, a few microseconds once the top of the tree
 * is cached.
 *
 * Format: https://maxmind.github.io/MaxMind-DB/ (search tree, 16-byte separator, data section, metadata).
 */

const META_MARKER = Buffer.from([0xab, 0xcd, 0xef, ...Buffer.from("MaxMind.com", "ascii")]);
const BLOCK = 4096;

type Source = { u8(off: number): number; slice(off: number, n: number): Buffer };

export type MmdbMetadata = { node_count: number; record_size: number; ip_version: number; database_type: string; build_epoch: number; [k: string]: unknown };

function decoder(src: Source, pointerBase: number) {
  const uint = (off: number, n: number) => {
    let v = 0;
    for (let i = 0; i < n; i++) v = v * 256 + src.u8(off + i);
    return v;
  };
  const decode = (off: number): [unknown, number] => {
    const ctrl = src.u8(off++);
    let type = ctrl >> 5;
    if (type === 1) {
      const ss = (ctrl >> 3) & 3;
      const v = ctrl & 7;
      let p: number;
      if (ss === 0) { p = v * 256 + src.u8(off); off += 1; }
      else if (ss === 1) { p = v * 65536 + uint(off, 2) + 2048; off += 2; }
      else if (ss === 2) { p = v * 16777216 + uint(off, 3) + 526336; off += 3; }
      else { p = uint(off, 4); off += 4; }
      return [decode(pointerBase + p)[0], off];
    }
    if (type === 0) type = 7 + src.u8(off++);
    let size = ctrl & 31;
    if (size === 29) size = 29 + src.u8(off++);
    else if (size === 30) { size = 285 + uint(off, 2); off += 2; }
    else if (size === 31) { size = 65821 + uint(off, 3); off += 3; }
    switch (type) {
      case 2: return [src.slice(off, size).toString("utf8"), off + size];
      case 3: return [src.slice(off, 8).readDoubleBE(0), off + 8];
      case 4: return [Buffer.from(src.slice(off, size)), off + size];
      case 5: case 6: case 9: case 10: return [uint(off, size), off + size];
      case 8: { let v = uint(off, size); if (size === 4 && v >= 2 ** 31) v -= 2 ** 32; return [v, off + size]; }
      case 7: {
        const out: Record<string, unknown> = {};
        for (let i = 0; i < size; i++) {
          const [k, o1] = decode(off);
          const [v, o2] = decode(o1);
          out[String(k)] = v;
          off = o2;
        }
        return [out, off];
      }
      case 11: {
        const out: unknown[] = [];
        for (let i = 0; i < size; i++) { const [v, o] = decode(off); out.push(v); off = o; }
        return [out, off];
      }
      case 14: return [size !== 0, off];
      case 15: return [src.slice(off, 4).readFloatBE(0), off + 4];
      default: throw new Error("mmdb: unsupported data type " + type);
    }
  };
  return decode;
}

/** Parses an IPv4 or IPv6 address into 4 or 16 bytes. IPv4-mapped IPv6 (::ffff:a.b.c.d) becomes IPv4. Null if invalid. */
export function parseIp(raw: string): number[] | null {
  let s = String(raw || "").trim();
  if (!s || s.length > 64) return null;
  const v4 = (t: string): number[] | null => {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(t);
    if (!m) return null;
    const b = m.slice(1).map(Number);
    return b.every((x) => x <= 255) ? b : null;
  };
  const four = v4(s);
  if (four) return four;
  s = s.replace(/%.*$/, "");
  if (!/^[0-9a-fA-F:.]+$/.test(s) || !s.includes(":")) return null;
  let tail: number[] = [];
  const lastColon = s.lastIndexOf(":");
  if (s.slice(lastColon + 1).includes(".")) {
    const t = v4(s.slice(lastColon + 1));
    if (!t) return null;
    tail = t;
    s = s.slice(0, lastColon + 1) + "0:0";
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const groups = (h: string) => (h === "" ? [] : h.split(":"));
  const head = groups(halves[0]);
  const rest = halves.length === 2 ? groups(halves[1]) : [];
  const fill = 8 - head.length - rest.length;
  if (halves.length === 1 ? head.length !== 8 : fill < 1) return null;
  const all = [...head, ...Array(halves.length === 2 ? fill : 0).fill("0"), ...rest];
  const bytes: number[] = [];
  for (const g of all) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
    const n = parseInt(g, 16);
    bytes.push(n >> 8, n & 255);
  }
  if (tail.length) bytes.splice(12, 4, ...tail);
  // IPv4-mapped: ::ffff:a.b.c.d
  if (bytes.slice(0, 10).every((b) => b === 0) && bytes[10] === 255 && bytes[11] === 255) return bytes.slice(12);
  return bytes;
}

export class MmdbReader {
  readonly metadata: MmdbMetadata;
  private readonly fd: number;
  private readonly blocks = new Map<number, Buffer>();
  private readonly treeSize: number;
  private readonly nodeBytes: number;
  private ipv4Start = -1;
  private readonly decode: (off: number) => [unknown, number];

  readonly path: string;
  private readonly maxBlocks: number;

  constructor(path: string, maxBlocks = 64) {
    this.path = path;
    this.maxBlocks = maxBlocks;
    this.fd = fs.openSync(path, "r");
    try {
      const size = fs.fstatSync(this.fd).size;
      const tailLen = Math.min(size, 128 * 1024);
      const tail = Buffer.alloc(tailLen);
      fs.readSync(this.fd, tail, 0, tailLen, size - tailLen);
      const at = tail.lastIndexOf(META_MARKER);
      if (at < 0) throw new Error("not a MaxMind DB file");
      const metaSrc: Source = { u8: (o) => tail[o], slice: (o, n) => tail.subarray(o, o + n) };
      this.metadata = decoder(metaSrc, at + META_MARKER.length)(at + META_MARKER.length)[0] as MmdbMetadata;
      const { node_count, record_size } = this.metadata;
      if (![24, 28, 32].includes(record_size)) throw new Error("unsupported record size " + record_size);
      this.nodeBytes = record_size / 4;
      this.treeSize = node_count * this.nodeBytes;
      const src: Source = { u8: (o) => this.u8(o), slice: (o, n) => this.slice(o, n) };
      this.decode = decoder(src, this.treeSize + 16);
    } catch (e) {
      fs.closeSync(this.fd);
      throw e;
    }
  }

  close() {
    this.blocks.clear();
    try { fs.closeSync(this.fd); } catch { /* already closed */ }
  }

  private block(i: number): Buffer {
    let b = this.blocks.get(i);
    if (b) {
      this.blocks.delete(i);
      this.blocks.set(i, b);
      return b;
    }
    b = Buffer.alloc(BLOCK);
    const n = fs.readSync(this.fd, b, 0, BLOCK, i * BLOCK);
    if (n < BLOCK) b = b.subarray(0, n);
    this.blocks.set(i, b);
    if (this.blocks.size > this.maxBlocks) this.blocks.delete(this.blocks.keys().next().value as number);
    return b;
  }

  private u8(off: number): number {
    const v = this.block(Math.floor(off / BLOCK))[off % BLOCK];
    if (v === undefined) throw new Error("mmdb: read past end of file");
    return v;
  }

  private slice(off: number, n: number): Buffer {
    const i = Math.floor(off / BLOCK);
    if (Math.floor((off + n - 1) / BLOCK) === i) return this.block(i).subarray(off % BLOCK, (off % BLOCK) + n);
    const b = Buffer.alloc(n);
    fs.readSync(this.fd, b, 0, n, off);
    return b;
  }

  private record(node: number, bit: number): number {
    const off = node * this.nodeBytes;
    const s = this.metadata.record_size;
    const u24 = (o: number) => this.u8(o) * 65536 + this.u8(o + 1) * 256 + this.u8(o + 2);
    if (s === 24) return u24(off + bit * 3);
    if (s === 32) { const o = off + bit * 4; return this.u8(o) * 16777216 + u24(o + 1); }
    const mid = this.u8(off + 3);
    return bit === 0 ? (mid >> 4) * 16777216 + u24(off) : (mid & 15) * 16777216 + u24(off + 4);
  }

  /** The record for an IP address, or null when the address is invalid or not in the database. */
  get<T = Record<string, unknown>>(ip: string): T | null {
    const bytes = parseIp(ip);
    if (!bytes) return null;
    const count = this.metadata.node_count;
    let node = 0;
    if (bytes.length === 4 && this.metadata.ip_version === 6) {
      if (this.ipv4Start < 0) {
        let n = 0;
        for (let i = 0; i < 96 && n < count; i++) n = this.record(n, 0);
        this.ipv4Start = n;
      }
      node = this.ipv4Start;
    } else if (bytes.length === 16 && this.metadata.ip_version === 4) {
      return null;
    }
    const bits = bytes.length * 8;
    for (let i = 0; i < bits && node < count; i++) node = this.record(node, (bytes[i >> 3] >> (7 - (i & 7))) & 1);
    if (node <= count) return null;
    return this.decode(this.treeSize + node - count)[0] as T;
  }
}
