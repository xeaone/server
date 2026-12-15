import type Context from './context.ts';

export default function Cors(origin: string) {
    return (context: Context) => {
        context.response.setHeader('Access-Control-Allow-Origin', origin);
    };
}
