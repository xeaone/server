import type Context from '../context.ts';
interface Options {
    spa?: boolean;
    path?: string;
}
export default function File(options?: Options): (context: Context) => Promise<void>;
export {};
//# sourceMappingURL=file.d.ts.map