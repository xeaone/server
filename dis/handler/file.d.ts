import type { Context } from '../types.ts';
interface FileOptions {
    spa?: boolean;
    path?: string;
}
export default function File(options?: FileOptions): (context: Context) => Promise<Response>;
export {};
//# sourceMappingURL=file.d.ts.map