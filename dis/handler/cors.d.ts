import type Context from '../context.ts';
export default function Cors({ age, origin, expose, headers, methods, credentials, }?: {
    age?: string;
    origin?: string;
    expose?: string;
    headers?: string;
    methods?: string;
    credentials?: string;
}): (context: Context) => void;
//# sourceMappingURL=cors.d.ts.map