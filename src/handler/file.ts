import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import type { Stats } from 'node:fs';

import type Context from '../context.ts';
import { entry } from '../variables.ts';
import media from '../tool/media.ts';

interface Options {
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

const send = (context: Context, path: string, stats: Stats): Promise<void> => {
    const contentType = media(path) ?? media('application/octet-stream');

    // date header if access timestamp is available
    if (stats.atime) context.response.setHeader('date', stats.atime.toUTCString());

    // last modified header if modification timestamp is available
    if (stats.mtime) context.response.setHeader('last-modified', stats.mtime.toUTCString());

    context.response.setHeader('cache-control', 'max-age=0, must-revalidate');

    const modifiedHeader = context.request.headers['if-modified-since'];
    if (modifiedHeader && stats.mtime.toUTCString() === modifiedHeader) {
        return context.notModified();
    }

    // const ifNoneMatchValue = context.request.headers['if-none-match'];
    // const requestTag = ifNoneMatchValue;
    // context.response.setHeader('etag', responseTag);
    // const responseTag = tag(stats);
    // if (requestTag === responseTag) {
    //     return context.notModified();
    // }

    const rangeHeader = context.request.headers['range'];
    const range = parseRange(rangeHeader, stats.size);
    if (!range) {
        context.response.setHeader('content-type', contentType);
        context.response.setHeader('content-length', `${stats.size}`);
        return context.ok(createReadStream(path));
    }

    // return 416 Range Not Satisfiable
    if (range.end < 0 || range.end < range.start || stats.size <= range.start) {
        context.response.setHeader('content-range', `bytes */${stats.size}`);
        return context.requestedRangeNotSatisfiable();
    }

    // clamps the range header value
    const start = Math.max(0, range.start);
    const end = Math.min(range.end, stats.size - 1);

    context.response.setHeader('accept-ranges', 'bytes');
    context.response.setHeader('content-range', `bytes ${start}-${end}/${stats.size}`);

    context.response.setHeader('content-type', contentType);
    context.response.setHeader('content-length', `${end - start + 1}`);

    // return 206 Partial Content
    return context.partialContent(createReadStream(path, { start, end }));
};

export default function File(options?: Options) {
    if (!options?.path) throw new Error('File - root required');

    const spa = options?.spa ?? false;

    const root = resolve(entry, options.path);
    const index = resolve(entry, options.path, 'index.html');

    const rootStats = fileStat(root);
    if (!rootStats) throw new Error(`File - root path is not found: ${root}`);

    const indexStats = fileStat(index);
    if (!indexStats) throw new Error(`File - index.html not found: ${index}`);

    return async (context: Context): Promise<void> => {
        const { pathname } = context.url;

        let path = pathname;

        path = normalize(path);

        // strip leading slashes
        path = path.replace(/^\/+/, '');

        // stipe ending slash
        path = path.replace(/\/+$/, '');

        // prepend root
        path = join(root, path);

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
            return context.notFound();
        }

        if (spa) {
            const rootIndexPath = join(root, 'index.html');
            const rootIndexStats = fileStat(rootIndexPath);
            if (rootIndexStats) {
                return send(context, rootIndexPath, rootIndexStats);
            }
        }

        return context.notFound();
    };
}
