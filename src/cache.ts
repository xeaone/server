import type Context from './context.ts';
import type { Handle } from './types.ts';

/**
 * @link https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control
 */

interface Options {
    maxAge?: number;
    public?: boolean;
    noStore?: boolean;
    noCache?: boolean;
    private?: boolean;
    mustRevalidate?: boolean;
}

export default function Cache(options?: Options): Handle {
    const defaults = {
        maxAge: 0,
        public: false,
        noStore: false,
        noCache: false,
        private: false,
        mustRevalidate: false,
        ...options
    };

    return function Handle(context: Context, overrides?: Options): void {
        const settings = { ...defaults, ...overrides };
        const value: string[] = [];

        if (settings.noStore) {
            value.push('no-store');
        } else {
            if (settings.private) {
                value.push('private');
            } else if (settings.public) {
                value.push('public');
            }

            if (settings.noCache) {
                value.push(`no-cache`);
            } else {
                if (settings.maxAge) {
                    value.push(`max-age=${settings.maxAge}`);
                }

                if (settings.mustRevalidate) {
                    value.push(`must-revalidate`);
                }
            }
        }

        context.response.setHeader('cache-control', value.join(', '));
    };
}
