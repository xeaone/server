import { createHash } from 'node:crypto';
import { extname, join } from 'node:path';
import { contentType } from './mime.ts';

export { extname, join };

export const media = {
    contentType(value: string): string {
        return contentType(value);
    }
};

export const calculate = async (data: unknown): Promise<string | undefined> => {
    let bytes: Uint8Array;
    if (typeof data === 'string') bytes = new TextEncoder().encode(data);
    else if (data instanceof Uint8Array) bytes = data;
    else if (data instanceof ArrayBuffer) bytes = new Uint8Array(data);
    else if (data && typeof data === 'object' && 'size' in data) {
        const stat = data as { size: number; mtime?: Date };
        const seed = `${stat.size}:${stat.mtime?.getTime() ?? 0}`;
        bytes = new TextEncoder().encode(seed);
    } else return undefined;
    return `"${createHash('sha1').update(bytes).digest('base64url')}"`;
};

export const ifNoneMatch = (header: string | undefined | null, etag: string): boolean => {
    if (!header) return true;
    if (header === '*') return false;
    return !header.split(/\s*,\s*/).includes(etag);
};

export const encodeBase64Url = (data: Uint8Array | string): string => {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    return Buffer.from(bytes).toString('base64url');
};

export const decodeBase64Url = (value: string): Uint8Array => {
    return new Uint8Array(Buffer.from(value, 'base64url'));
};

