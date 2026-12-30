import type { Stats } from 'node:fs';
import type { Context } from '../context.ts';

import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

import { entryFolder } from '../node/tool.ts';

import { mediaType } from '../media.ts';
import { Forbidden, NotFound, NotModified, Ok, PartialContent, RangeNotSatisfiable } from '../status.ts';

const entry = entryFolder();

interface FileOptions {
    spa?: boolean;
    path?: string;
}

const fileStat = (path: string) => {
    try {
        return statSync(path);
    } catch {
        return null;
    }
};

// const fileStat = async (path: string) => {
//     return stat(path)
//         .then((stat) => (stat.isFile() ? stat : null))
//         .catch(() => null);
// };

// const tag = (stats: Stats): string => {
//     const content = `${stats.size}:${stats.mtime.getTime()}`;
//     const buffer = Buffer.from(content);
//     const hash = createHash('sha256').update(buffer).digest('hex');
//     return `"${hash}"`;
// };

const parseRange = function (range: string | undefined, size: number) {
    if (!range) return null;
    if (size < 1) return null;

    const [value] = range.replace('bytes=', '').split(',');
    const parts = value.trim().split('-');
    const [start, end] = parts.map((part) => parseInt(part));

    if (Number.isFinite(start)) {
        if (Number.isFinite(end)) {
            return { start: start, end: end };
        } else {
            return { start: start, end: size - 1 };
        }
    } else {
        if (Number.isFinite(end)) {
            // example: `bytes=-100` means the last 100 bytes.
            return { start: size - end, end: size - 1 };
        } else {
            // failed to parse range header
            return null;
        }
    }
};

const send = async (context: Context, path: string, stats: Stats): Promise<Response> => {
    const contentType = mediaType(path);

    // last modified header if modification timestamp is available
    if (stats.mtime) context.headers.set('last-modified', stats.mtime.toUTCString());

    // return 304 Not Modified if the resource has not changed
    const modifiedHeader = context.request.headers.get('if-modified-since');
    if (modifiedHeader && stats.mtime.toUTCString() === modifiedHeader) {
        return context.end(NotModified);
    }

    // date header if access timestamp is available
    if (stats.atime) context.headers.set('date', stats.atime.toUTCString());

    context.headers.set('cache-control', 'max-age=0, must-revalidate');
    context.headers.set('content-type', contentType);

    // const ifNoneMatchValue = context.request.headers['if-none-match'];
    // const requestTag = ifNoneMatchValue;
    // headers.set('etag', requestTag);
    // const responseTag = tag(stats);
    // if (requestTag === responseTag) return 304;

    const range = parseRange(context.request.headers.get('range') ?? undefined, stats.size);
    if (!range) {
        const stream = createReadStream(path);
        return context.end(Ok, stream, { 'content-length': `${stats.size}` });
    }

    // clamps the range header value
    const start = Math.max(0, range.start);
    const end = Math.min(range.end, stats.size - 1);

    // return 416 Range Not Satisfiable
    if (stats.size <= start) {
        context.headers.set('content-range', `bytes */${stats.size}`);
        return context.end(RangeNotSatisfiable);
    }

    context.headers.set('accept-ranges', 'bytes');
    context.headers.set('content-range', `bytes ${start}-${end}/${stats.size}`);
    context.headers.set('content-length', `${end - start + 1}`);

    const body = createReadStream(path, { start, end });
    return context.end(PartialContent, body);
};

export const File = (options?: FileOptions) => {
    if (!options?.path) throw new Error('File - root required');

    const spa = options?.spa ?? false;
    const root = resolve(entry, options.path);
    const index = resolve(entry, options.path, 'index.html');

    const rootStats = fileStat(root);
    if (!rootStats) throw new Error(`File - root path is not found: ${root}`);

    const indexStats = fileStat(index);
    if (!indexStats) throw new Error(`File - index.html not found: ${index}`);

    return async (context: Context): Promise<Response> => {
        const { pathname } = context.url;

        let path = pathname;

        path = normalize(path);

        // strip leading slashes
        path = path.replace(/^\/+/, '');

        // stipe ending slash
        path = path.replace(/\/+$/, '');

        // prepend root
        path = join(root, path);

        // Security: prevent path traversal attacks
        path = resolve(path);
        if (!path.startsWith(root)) {
            return context.end(Forbidden);
        }

        // add index.html if there is no extension
        const extension = extname(path);
        if (!extension) {
            path = join(path, 'index.html');
        }

        const originalStats = fileStat(path);
        if (originalStats) {
            return send(context, path, originalStats);
        }

        // if there is an extension and it is not an index.html return not found
        if (!path.endsWith('index.html') && path.includes('.')) {
            return context.end(NotFound);
        }

        if (spa) {
            const rootIndexPath = join(root, 'index.html');
            const rootIndexStats = fileStat(rootIndexPath);
            if (rootIndexStats) {
                return send(context, rootIndexPath, rootIndexStats);
            }
        }

        return context.end(NotFound);
    };
};
