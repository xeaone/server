import type { Http2SecureServer, Http2Server, Http2ServerRequest, Http2ServerResponse } from 'node:http2';
import type { IncomingMessage, Server as HttpServer, ServerResponse } from 'node:http';
import type { SecureServerOptions, ServerOptions } from 'node:http2';
import type { Server as HttpsServer } from 'node:https';

import type Context from './context.ts';
import { methods } from './variables.ts';

export type Exclude = [method: Methods, path: string, ...paths: string[]];

export type Methods = (typeof methods)[number];
export type Handle = (context: Context, ...args: any[]) => void | Promise<void>;

export interface Handler {
    handle: Handle;
    method: Methods;
    // https://developer.mozilla.org/en-US/docs/Web/API/URLPattern/URLPattern
    pattern: URLPattern;
}

export type Code = number;
export type Head = Record<string, string>;

export type Body =
    | null
    | Blob
    | number
    | string
    | boolean
    | undefined
    | Array<any>
    | ArrayBuffer
    | ReadableStream
    | Record<string, any>
    | ArrayBufferView<ArrayBuffer>;

export type Method =
    | 'GET'
    | 'QUERY'
    | 'HEAD'
    | 'OPTIONS'
    | 'TRACE'
    | 'PUT'
    | 'DELETE'
    | 'POST'
    | 'PATCH'
    | 'CONNECT';

export type NodeRequest = Http2ServerRequest & IncomingMessage;
export type NodeResponse = Http2ServerResponse & ServerResponse;
export type NodeServer = Http2SecureServer | Http2Server | HttpServer | HttpsServer;
export type NodeServerOptions = SecureServerOptions & ServerOptions;

