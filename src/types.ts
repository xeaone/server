import type { Http2SecureServer, Http2Server, Http2ServerRequest, Http2ServerResponse } from 'node:http2';

import type {
    Server as HttpServer,
    IncomingMessage as HttpRequest,
    ServerResponse as HttpResponse,
} from 'node:http';

import type { SecureServerOptions, ServerOptions } from 'node:http2';
import type { Server as HttpsServer } from 'node:https';

import { methods } from './variables.ts';
import context from './context.ts';

// export type NodeRequest = Http2ServerRequest & IncomingMessage;
// export type NodeResponse = Http2ServerResponse & ServerResponse;

export type NodeRequest = Http2ServerRequest | HttpRequest;
export type NodeResponse = Http2ServerResponse | HttpResponse;
export type NodeServerOptions = SecureServerOptions & ServerOptions;
export type NodeServer = Http2SecureServer | Http2Server | HttpServer | HttpsServer;

export type State = Map<symbol, any>;

// export type Body = BodyInit | null | undefined;

export type Head = HeadersInit | null | undefined;

export type Body =
    | BodyInit
    | null
    | number
    | string
    | boolean
    | undefined
    | Array<any>
    | ReadableStream
    | Record<any, any>;

// export type Body =
//     | null
//     | Blob
//     | number
//     | string
//     | boolean
//     | undefined
//     | Array<any>
//     | ArrayBuffer
//     | ReadableStream
//     | Record<string, any>
//     | ArrayBufferView<ArrayBuffer>;

export type Context = ReturnType<typeof context>;

// export interface Context {
//     readonly url: URL;
//     readonly method: string;
//     readonly headers: Headers;
//     readonly request: Request;

//     /**
//      * Storage that can used to cache or share data between handles.
//      */
//     readonly state: State;

//     /**
//      * Create a new Response and uses the context.headers, context.body, and context.status.
//      */
//     readonly response: Response;

//     /**
//      * The Response status code that will be used on the Response.
//      * */
//     status: number;

//     /**
//      * The Response body that will be used on the Response.
//      * */
//     body: Body;

//     // readonly input: NodeRequest | undefined;
//     // readonly output: NodeResponse | undefined;
// }

export type Methods = (typeof methods)[number];
export type Listener = (request: Request) => Promise<Response | void> | Response | void;
export type Handle = (context: Context) => Promise<Response | void> | Response | symbol | void;
// export type Handle = (context: Context) => Promise<Response | symbol | void> | Response | symbol | void;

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
