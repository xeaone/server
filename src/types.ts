import type Context from './context.ts';

export type Handle = (context: Context) => Promise<Response | void> | Response | void;

export type Code = number;
export type Head = Record<string, string>;

// export type Body = BodyInit | null | undefined | Record<string, any> | Array<any>;
export type Body =
    | null
    | Blob
    | string
    | undefined
    | Array<any>
    | ArrayBuffer
    | ReadableStream
    | Record<string, any>
    | ArrayBufferView<ArrayBuffer>;

// export type Method = 'get' | 'head' | 'post' | 'put' | 'delete' | 'connect' | 'options' | 'trace' | 'patch';

export type Method = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'CONNECT' | 'OPTIONS' | 'TRACE' | 'PATCH';

// export interface Tool {
//     router: Router,
//     payload: Payload,
//     session: Session,
//     normalize: Normalize,
// }
