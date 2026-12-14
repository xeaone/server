import type Context from './context.ts';
import { arrayBuffer, blob, json, text } from 'node:stream/consumers';
import type { Handle } from './types.ts';

type Parse = 'json' | 'text' | 'blob' | 'arrayBuffer';

type Options = {
    parse?: Parse;
};

// TODO: should be more selective on the routes

export default function Payload(options?: Options): Handle {
    const parse = options?.parse ?? 'json';

    const initial = (): Record<string, unknown> | string | Blob | ArrayBuffer => {
        switch (parse) {
            case 'json':
                return {};
            case 'text':
                return '';
            case 'blob':
                return new Blob();
            case 'arrayBuffer':
                return new ArrayBuffer(0);
        }
    };

    return async function Handle(context: Context, use?: boolean): Promise<void> {
        if (use === false) return;

        context.set('payload', { data: initial() });

        try {
            switch (parse) {
                case 'json':
                    context.tool.payload.data = await json(context.request);
                    break;
                case 'text':
                    context.tool.payload.data = await text(context.request);
                    break;
                case 'blob':
                    context.tool.payload.data = await blob(context.request);
                    break;
                case 'arrayBuffer':
                    context.tool.payload.data = await arrayBuffer(context.request);
                    break;
            }
        } catch {
            context.tool.payload.data = initial();
        }
    };
}
