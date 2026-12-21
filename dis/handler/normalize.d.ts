import type Context from '../context.ts';
/**
 * ## Normalize URL
 * Strips ending `index.html`, `.html`, `/` and replaces duplicate `//`
 * options
 * - redirect `www = false`
 * - redirect `https = false`
 */
interface Options {
    www?: boolean;
    https?: boolean;
}
export default function Normalize(options?: Options): (context: Context) => void;
export {};
//# sourceMappingURL=normalize.d.ts.map