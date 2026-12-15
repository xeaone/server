import type Context from './context.ts';

/**
 * Resource: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Forwarded
 */

interface Forwarded {
    data: {
        by: Array<string>;
        for: Array<string>;
        host: Array<string>;
        proto: Array<string>;
    };
}

// declare module '@xeaone/server' {
declare module './context.ts' {
    interface Tools {
        forwarded: Forwarded;
    }
}

export default function Forwarded() {
    return Object.assign(
        (context: Context): void => {

            context.tool.forwarded = {
                data: {
                    by: [],
                    for: [],
                    host: [],
                    proto: []
                }
            };

            // context.set('forwarded', tool);

            const forwarded = context.request.headers['forwarded'] ?? '';
            const parts = forwarded.toLowerCase().split(';');

            for (const part of parts) {
                const items = part.split(', ');

                for (const item of items) {
                    const [name, itemValue] = item.split('=');

                    if (name !== 'by' && name !== 'for' && name !== 'host' && name !== 'proto') continue;

                    const value =
                        itemValue.startsWith('"') && itemValue.endsWith('"')
                            ? itemValue.slice(1, -1)
                            : itemValue;

                    context.tool.data[name].push(value);
                }
            }
        },
        {
            read: (context: Context) => {
                return context.tool.forwarded.data;
            }
        }
    );
}
