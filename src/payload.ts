import type Context from './context.ts';
import { arrayBuffer, blob, json, text } from 'node:stream/consumers';

type Options = {
    parse?: 'json' | 'text' | 'blob' | 'arrayBuffer';
};

export default function Payload(options?: Options) {
    const parse = options?.parse ?? 'json';

    // const initial = (): Record<string, unknown> | string | Blob | ArrayBuffer => {
    //     switch (parse) {
    //         case 'json':
    //             return {};
    //         case 'text':
    //             return '';
    //         case 'blob':
    //             return new Blob();
    //         case 'arrayBuffer':
    //             return new ArrayBuffer(0);
    //     }
    // };

    return Object.assign(
        async (context: Context): Promise<void> => {
            context.set('payload', {});
            // try {
            //     switch (parse) {
            //         case 'json':
            //             context.tool.payload.data = await json(context.request);
            //             break;
            //         case 'text':
            //             context.tool.payload.data = await text(context.request);
            //             break;
            //         case 'blob':
            //             context.tool.payload.data = await blob(context.request);
            //             break;
            //         case 'arrayBuffer':
            //             context.tool.payload.data = await arrayBuffer(context.request);
            //             break;
            //     }
            // } catch {
            //     context.tool.payload.data = initial();
            // }
        },
        {
            json: (context: Context) => json(context.request),
            text: (context: Context) => text(context.request),
            blob: (context: Context) => blob(context.request),
            arrayBuffer: (context: Context) => arrayBuffer(context.request)
        }
    );
}
