import type { Context } from '../context.ts';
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
export declare const Normalize: (options?: NormalizeOptions) => (context: Context) => Response | void;
export {};
//# sourceMappingURL=normalize.d.ts.map