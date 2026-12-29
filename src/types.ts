import type { Http2SecureServer, Http2Server, Http2ServerRequest, Http2ServerResponse } from 'node:http2';

import type {
    Server as HttpServer,
    IncomingMessage as HttpRequest,
    ServerResponse as HttpResponse,
} from 'node:http';

import type { SecureServerOptions, ServerOptions } from 'node:http2';
import type { Server as HttpsServer } from 'node:https';

import { methods } from './variables.ts';
import type { Context } from './context.ts';

// export type NodeRequest = Http2ServerRequest & IncomingMessage;
// export type NodeResponse = Http2ServerResponse & ServerResponse;

export type NodeRequest = Http2ServerRequest | HttpRequest;
export type NodeResponse = Http2ServerResponse | HttpResponse;
export type NodeServerOptions = SecureServerOptions & ServerOptions;
export type NodeServer = Http2SecureServer | Http2Server | HttpServer | HttpsServer;

export type State = Map<symbol, any>;

export type Head = HeadersInit | Record<PropertyKey, string | number | boolean> | null | undefined;

export type Body =
    BodyInit | null | number | string | boolean | undefined | Array<any> | ReadableStream | Record<any, any>;

export type Methods = (typeof methods)[number];
export type Listener = (request: Request) => Promise<Response | void> | Response | void;
export type Handle = (context: Context) => Promise<Response | void> | Response | void;

export type Method =
    'GET' | 'QUERY' | 'HEAD' | 'OPTIONS' | 'TRACE' | 'PUT' | 'DELETE' | 'POST' | 'PATCH' | 'CONNECT';
