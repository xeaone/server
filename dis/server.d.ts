import type { Handle, NodeServerOptions } from './types.ts';
interface Options {
    key?: string;
    cert?: string;
    port?: number;
    version?: 1 | 2;
    hostname?: string;
}
export declare const Server: ({ key, cert, port, version, hostname, ...options }?: Options & NodeServerOptions) => {
    start: () => Promise<void>;
    stop: () => Promise<void>;
    use: (handle: Handle) => /*elided*/ any;
    add: (methods: string | string[], paths: string | string[], ...handles: Array<Handle>) => /*elided*/ any;
};
export {};
//# sourceMappingURL=server.d.ts.map