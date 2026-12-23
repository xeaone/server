import type { Handle, Methods, NodeServerOptions } from '../types.js';
declare const Server: ({
    key,
    cert,
    port,
    version,
    hostname,
    ...options
}?: {
    key?: string;
    cert?: string;
    port?: number;
    version?: 2 | 1;
    hostname?: string;
} & NodeServerOptions) => {
    instance:
        | import('node:http2').Http2Server<
              typeof import('node:http').IncomingMessage,
              typeof import('node:http').ServerResponse,
              typeof import('node:http2').Http2ServerRequest,
              typeof import('node:http2').Http2ServerResponse
          >
        | import('node:http').Server<
              typeof import('node:http').IncomingMessage,
              typeof import('node:http').ServerResponse
          >;
    add(method: Methods, pathname: string, handles: Handle[]): void;
    /** handle for any method or any path  */
    use(...handles: Handle[]): void;
    /** http method based handlers */
    get(path: string, ...handles: Handle[]): /*elided*/ any;
    query(path: string, ...handles: Handle[]): /*elided*/ any;
    head(path: string, ...handles: Handle[]): /*elided*/ any;
    post(path: string, ...handles: Handle[]): /*elided*/ any;
    put(path: string, ...handles: Handle[]): /*elided*/ any;
    connect(path: string, ...handles: Handle[]): /*elided*/ any;
    delete(path: string, ...handles: Handle[]): /*elided*/ any;
    options(path: string, ...handles: Handle[]): /*elided*/ any;
    patch(path: string, ...handles: Handle[]): /*elided*/ any;
    trace(path: string, ...handles: Handle[]): /*elided*/ any;
    any(path: string, ...handles: Handle[]): /*elided*/ any;
    /** server controls */
    start(): Promise<void>;
    stop(): Promise<void>;
};
export default Server;
//# sourceMappingURL=server.d.ts.map
