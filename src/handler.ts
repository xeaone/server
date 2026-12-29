import type { Handle } from './types.ts';

/**
 *
 */
export const Handler = (...handles: Array<Handle>): Handle => {
    return async (context) => {
        for (const handle of handles) {
            const result = await handle(context);
            if (result instanceof Response) return result;
        }
    };
};
