import type { Server as HttpServer } from 'node:http';
import type { Server as HttpsServer } from 'node:https';
import type { SecureServerOptions, ServerOptions } from 'node:http2';
import type { Http2SecureServer, Http2Server } from 'node:http2';
import type { Handle, Methods } from './types.ts';
declare const Server: (options?: {
    port?: number;
    hostname?: string;
    key?: string;
    cert?: string;
    protocol?: 'http1' | 'https1' | 'http2' | 'https2';
} & SecureServerOptions & ServerOptions) => {
    instance: Http2SecureServer<typeof import("node:http").IncomingMessage, typeof import("node:http").ServerResponse, typeof import("node:http2").Http2ServerRequest, typeof import("node:http2").Http2ServerResponse> | Http2Server<typeof import("node:http").IncomingMessage, typeof import("node:http").ServerResponse, typeof import("node:http2").Http2ServerRequest, typeof import("node:http2").Http2ServerResponse> | HttpServer<typeof import("node:http").IncomingMessage, typeof import("node:http").ServerResponse> | HttpsServer<typeof import("node:http").IncomingMessage, typeof import("node:http").ServerResponse>;
    add(method: Methods, path: string, handles: Handle[]): void;
    /** handle for any method or any url pattern  */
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
    start(): Promise<unknown>;
    stop(): Promise<void>;
};
export default Server;
//# sourceMappingURL=server.d.ts.map