import type Context from './context.ts';
import type { Handle } from './types.ts';

export default function Cors(origin: string): Handle {
    return function Handle(context: Context) {
        context.response.setHeader('Access-Control-Allow-Origin', origin);
    };
}
