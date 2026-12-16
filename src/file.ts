import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { createHash } from 'node:crypto';
import { extname, join, normalize, resolve } from 'node:path';
import { readFile, stat } from 'node:fs/promises';
import type { Stats } from 'node:fs';

import type Context from './context.ts';
import media from './media.ts';

interface Options {
    spa?: boolean;
    path?: string;
}

const fileStat = async (path: string) => {
    return stat(path)
        .then((stat) => (stat.isFile() ? stat : null))
        .catch(() => null);
};

const rangeRegex = /bytes=(?<start>\d+)?-(?<end>\d+)?$/u;
const parseRangeHeader = function (rangeValue: string | null | undefined, fileSize: number) {
    if (!rangeValue) return null;
    if (fileSize < 1) return null;

    const parsed = rangeValue.match(rangeRegex);

    if (!parsed || !parsed.groups) {
        // failed to parse range header
        return null;
    }

    const { start, end } = parsed.groups;
    if (start !== undefined) {
        if (end !== undefined) {
            return { start: +start, end: +end };
        } else {
            return { start: +start, end: fileSize - 1 };
        }
    } else {
        if (end !== undefined) {
            // example: `bytes=-100` means the last 100 bytes.
            return { start: fileSize - +end, end: fileSize - 1 };
        } else {
            // failed to parse range header
            return null;
        }
    }
};

// const tag = (stats: Stats): string => {
//     const content = `${stats.size}:${stats.mtime.getTime()}`;
//     const buffer = Buffer.from(content);
//     const hash = createHash('sha256').update(buffer).digest('hex');
//     return `"${hash}"`;
// };

const send = async (context: Context, path: string, stats: Stats): Promise<void> => {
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

    const range = parseRangeHeader(context.request.headers['range'], stats.size);
    if (!range) {
        context.response.setHeader('content-type', contentType);
        context.response.setHeader('content-length', `${stats.size}`);
        return context.ok(createReadStream(path));
    }

    // return 416 Range Not Satisfiable if invalid range header value
    if (range.end < 0 || range.end < range.start || stats.size <= range.start) {
        context.response.setHeader('content-range', `bytes */${stats.size}`);
        return context.requestedRangeNotSatisfiable();
    }

    // clamps the range header value
    const start = Math.max(0, range.start);
    const end = Math.min(range.end, stats.size - 1);
    const contentLength = end - start + 1;

    context.response.setHeader('accept-ranges', 'bytes');
    context.response.setHeader('content-range', `bytes ${start}-${end}/${stats.size}`);
    context.response.setHeader('content-type', contentType);
    context.response.setHeader('content-length', `${contentLength}`);

    // return 206 Partial Content
    // return context.partialContent(data.subarray(start, start + contentLength));
    return context.partialContent(createReadStream(path, { start, end: start + contentLength }));
    // return context.partialContent(Readable.toWeb(createReadStream(path, { start, end })));
};

export default function File(options?: Options) {
    if (!options?.path) throw new Error('File - root required');

    const spa = options?.spa ?? false;
    const root = resolve(options?.path ?? '');

    return async (context: Context): Promise<void> => {
        const { pathname } = context.url;

        let path = pathname;

        path = normalize(path);

        // strip leading slashes
        path = path.replace(/^\/+/, '');

        // stipe ending slash
        path = path.replace(/\/+$/, '');

        // path = path.endsWith('/') ? `${path}index.html` : path;

        path = join(root, path);

        const extension = extname(path);

        if (!extension) {
            path = join(path, 'index.html');
        }

        const originalStats = await fileStat(path);
        if (originalStats) {
            return send(context, path, originalStats);
        }

        if (path.includes('.')) {
            return context.notFound();
        }

        // if (!path.endsWith('.html') && path.includes('.')) {
        //     return context.notFound();
        // }

        // const relativeIndexPath = join(path.slice(0, -5), 'index.html');
        // const relativeIndexStats = await fileStat(relativeIndexPath);
        // if (relativeIndexStats) {
        //     return send(context, relativeIndexPath, extension, relativeIndexStats);
        // }

        if (spa) {
            const rootIndexPath = join(root, 'index.html');
            const rootIndexStats = await fileStat(rootIndexPath);
            if (rootIndexStats) {
                return send(context, rootIndexPath, rootIndexStats);
            }
        }

        return context.notFound();
    };
}
