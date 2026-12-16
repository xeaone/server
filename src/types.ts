import type Context from './context.ts';

export type Handle = (context: Context, ...args: any[]) => void | Promise<void>;

export type Methods =
    | 'GET'
    | 'QUERY'
    | 'HEAD'
    | 'OPTIONS'
    | 'TRACE'
    | 'PUT'
    | 'DELETE'
    | 'POST'
    | 'PATCH'
    | 'CONNECT'
    | 'get'
    | 'query'
    | 'head'
    | 'options'
    | 'trace'
    | 'put'
    | 'delete'
    | 'post'
    | 'patch'
    | 'connect'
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

// export interface Tool {
//     router: Router,
//     payload: Payload,
//     session: Session,
//     normalize: Normalize,
// }
