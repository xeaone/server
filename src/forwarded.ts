import type Context from './context.ts';

/**
 * Resource: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Forwarded
 */

type ForwardedData = {
    by: Array<string>;
    for: Array<string>;
    host: Array<string>;
    proto: Array<string>;
};

export default function Forwarded() {
    return Object.assign(
        (context: Context): void => {
            context.set('forwarded', {});
            const f = context.get('forwarded');

            const forwarded = context.request.headers['forwarded'] ?? '';
            const parts = forwarded.toLowerCase().split(';');

            const data: ForwardedData = {
                by: [],
                for: [],
                host: [],
                proto: []
            };

            for (const part of parts) {
                const items = part.split(', ');

                for (const item of items) {
                    const [name, itemValue] = item.split('=');

                    if (name !== 'by' && name !== 'for' && name !== 'host' && name !== 'proto') continue;

                    const value =
                        itemValue.startsWith('"') && itemValue.endsWith('"')
                            ? itemValue.slice(1, -1)
                            : itemValue;

                    data[name].push(value);
                }
            }

            context.tool.forwarded.data = data;
        },
        {
            read: (context: Context) => context.tool.forwarded.data
        }
    );
}
