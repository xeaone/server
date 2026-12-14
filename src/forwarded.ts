import type Context from './context.ts';
import type { Handle } from './types.ts';

/**
 * Resource: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Forwarded
 */

type ForwardedData = {
    by: Array<string>;
    for: Array<string>;
    host: Array<string>;
    proto: Array<string>;
};

export default function Forwarded(): Handle {
    const data: ForwardedData = {
        by: [],
        for: [],
        host: [],
        proto: []
    };

    return function Handle(context: Context): void {
        context.set('forwarded', { data });

        const forwardedHeader = context.request.headers['forwarded'] ?? context.request.headers['Forwarded'];
        const forwarded = Array.isArray(forwardedHeader)
            ? forwardedHeader.join(', ')
            : (forwardedHeader ?? '');

        const parts = forwarded.toLowerCase().split(';');

        for (const part of parts) {
            const items = part.split(', ');

            for (const item of items) {
                const [name, itemValue] = item.split('=');

                if (name !== 'by' && name !== 'for' && name !== 'host' && name !== 'proto') continue;

                const value =
                    itemValue.startsWith('"') && itemValue.endsWith('"') ? itemValue.slice(1, -1) : itemValue;

                context.tool.forwarded.data[name].push(value);
            }
        }
    };
}
