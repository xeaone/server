import type { Context } from '../context.ts';
interface FileOptions {
    spa?: boolean;
    path?: string;
}
export declare const File: (options?: FileOptions) => (context: Context) => Promise<Response>;
export {};
//# sourceMappingURL=file.d.ts.map