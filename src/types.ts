import type Context from './context.ts';

export type Handle = (context: Context, ...args: any[]) => void | Promise<void>;

export type Methods =
    | 'CONNECT'
    | 'DELETE'
    | 'GET'
    | 'HEAD'
    | 'OPTIONS'
    | 'PATCH'
    | 'POST'
    | 'PUT'
    | 'TRACE'
    | 'connect'
    | 'delete'
    | 'get'
    | 'head'
    | 'options'
    | 'patch'
    | 'post'
    | 'put'
    | 'trace'
    | '*';

export interface Handler {
    handle: Handle;
    method: Methods;
    // https://developer.mozilla.org/en-US/docs/Web/API/URLPattern/URLPattern
    pattern: URLPattern;
}

export type Code = number;
export type Head = Record<string, string>;

// export type Body = BodyInit | null | undefined | Record<string, any> | Array<any>;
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

export type Method = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'CONNECT' | 'OPTIONS' | 'TRACE' | 'PATCH';

// export interface Tool {
//     router: Router,
//     payload: Payload,
//     session: Session,
//     normalize: Normalize,
// }
