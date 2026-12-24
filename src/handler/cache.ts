import type { Context } from '../types.ts';

/**
 * @link https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control
 */

interface CacheOptions {
    maxAge?: number;
    public?: boolean;
    noStore?: boolean;
    noCache?: boolean;
    private?: boolean;
    mustRevalidate?: boolean;
}

export default function Cache(options: CacheOptions = {}) {
    options = {
        maxAge: 0,
        public: false,
        noStore: false,
        noCache: false,
        private: false,
        mustRevalidate: false,
        ...options,
    };

    return (context: Context): void => {
        const value: string[] = [];

        if (options.noStore) {
            value.push('no-store');
        } else {
            if (options.private) {
                value.push('private');
            } else if (options.public) {
                value.push('public');
            }

            if (options.noCache) {
                value.push(`no-cache`);
            } else {
                if (options.maxAge) {
                    value.push(`max-age=${options.maxAge}`);
                }

                if (options.mustRevalidate) {
                    value.push(`must-revalidate`);
                }
            }
        }

        context.headers.set('cache-control', value.join(', '));
    };
}
