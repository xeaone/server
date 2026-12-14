import { calculate, extname, ifNoneMatch, join, media } from './deps.ts';
import { readFile, stat as fsStat } from 'node:fs/promises';
import type { Stats } from 'node:fs';
import type Context from './context.ts';
import type { Handle } from './types.ts';

interface Options {
    spa?: boolean;
    path?: string;
}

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

// const parseAcceptEncodingHeaders = function (data: string | null) {
//     return data?.split(/\s*,\s*/) ?? [];
// };

export default function File(options?: Options): Handle {
    const spa = options?.spa ?? false;
    const root = options?.path ?? '';

    const send = async (context: Context, path: string, extension: string, stat: Stats): Promise<void> => {
        const contentType = media.contentType(extension) ?? media.contentType('application/octet-stream');

        // date header if access timestamp is available
        if (stat.atime) context.response.setHeader('date', stat.atime.toUTCString());

        // last modified header if modification timestamp is available
        if (stat.mtime) context.response.setHeader('last-modified', stat.mtime.toUTCString());

        const ifNoneMatchValue = context.request.headers['if-none-match'];
        const ifModifiedSinceValue = context.request.headers['if-modified-since'];
        if (
            !ifNoneMatchValue &&
            ifModifiedSinceValue &&
            stat.mtime &&
            stat.mtime.getTime() < new Date(ifModifiedSinceValue).getTime() + 1000
        ) {
            return context.notModified();
        }

        const etag = await calculate(stat);
        if (etag) {
            context.response.setHeader('etag', etag);
            if (!ifNoneMatch(ifNoneMatchValue, etag)) {
                return context.notModified();
            }
        }

        const range = parseRangeHeader(context.request.headers['range'], stat.size);
        if (!range) {
            context.response.setHeader('content-type', contentType);
            context.response.setHeader('content-length', `${stat.size}`);
            const data = await readFile(path);
            return context.ok(data);
        }

        // return 416 Range Not Satisfiable if invalid range header value
        if (range.end < 0 || range.end < range.start || stat.size <= range.start) {
            context.response.setHeader('content-range', `bytes */${stat.size}`);
            return context.requestedRangeNotSatisfiable();
        }

        // clamps the range header value
        const start = Math.max(0, range.start);
        const end = Math.min(range.end, stat.size - 1);
        const contentLength = end - start + 1;

        context.response.setHeader('accept-ranges', 'bytes');
        context.response.setHeader('content-range', `bytes ${start}-${end}/${stat.size}`);
        context.response.setHeader('content-type', contentType);
        context.response.setHeader('content-length', `${contentLength}`);

        // return 206 Partial Content
        const data = await readFile(path);
        return context.partialContent(data.subarray(start, start + contentLength));
    };

    return async function (context: Context, use?: boolean): Promise<void> {
        if (use === false) return;

        if (!root) throw new Error('File - path required');

        let path = decodeURIComponent(context.url.pathname);
        path = path.endsWith('/') ? `${path}index.html` : path;
        path = join(root, path);

        let extension = extname(path).slice(1);

        if (!extension) {
            extension = 'html';
            path = `${path}.html`;
        }

        let stat;

        try {
            stat = await fsStat(path);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                if (!path.endsWith('.html') && path.includes('.')) {
                    return context.notFound();
                }

                try {
                    path = join(path.slice(0, -5), 'index.html');
                    stat = await fsStat(path);
                } catch (error) {
                    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                        if (spa) {
                            try {
                                path = join(root, 'index.html');
                                stat = await fsStat(path);
                            } catch (error) {
                                if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                                    return context.notFound();
                                } else {
                                    throw error;
                                }
                            }
                        } else {
                            return context.notFound();
                        }
                    } else {
                        throw error;
                    }
                }
            } else {
                throw error;
            }
        }

        return send(context, path, extension, stat);
    };
}
