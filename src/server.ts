import type { Handle, Listener } from './types.ts';

import Instance from './node/instance.ts';
import Handler from './handler.ts';
import Context from './context.ts';

interface Options {
    key?: string;
    cert?: string;
    port?: number;
    version?: 2 | 1;
    hostname?: string;
}

export default function Server(options: Options) {
    const handles: Array<Handle> = [];

    const listener: Listener = async (request) => {
        const context = Context(request);
        for (const handle of handles) {
            const result = await handle(context);
            if (result instanceof Response) {
                // todo end response
                break;
            }
        }
    };

    const { start, stop } = Instance(options, listener);

    return {
        start,
        stop,
        use(handle: Handle) {
            handles.push(handle);
            return this;
        },
        add(methods: string | string[], paths: string | string[], ...handles: Array<Handle>) {
            const handle = Handler.apply(undefined, [methods, paths, ...handles]);
            handles.push(handle);
            return this;
        },
    };
}
