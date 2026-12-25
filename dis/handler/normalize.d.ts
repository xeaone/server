import type { Context } from '../types.ts';
/**
 * ## Normalize URL
 * Strips ending `index.html`, `.html`, `/` and replaces duplicate `//`
 * options
 * - redirect `www = false`
 * - redirect `https = false`
 */
interface NormalizeOptions {
    www?: boolean;
    https?: boolean;
}
export default function Normalize(options?: NormalizeOptions): (context: Context) => Response | void;
export {};
//# sourceMappingURL=normalize.d.ts.map