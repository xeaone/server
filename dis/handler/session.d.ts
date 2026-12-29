import type { Context } from '../types.ts';
type Exclude = [method: string, path: string, ...paths: string[]];
type Callback = (context: Context) => Promise<Response | void> | Response | void;
type SessionData = Record<string, any>;
interface SessionOptions {
    secret: string;
    name?: string;
    exclude?: Exclude[];
    expiration?: number;
    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    partitioned?: boolean;
    sameSite?: 'Strict' | 'Lax' | 'None';
    validate?: Callback;
    forbidden?: Callback;
    unauthorized?: Callback;
}
export declare const sessionSymbol: unique symbol;
export declare const sessionCreate: (context: Context, data: SessionData) => void;
export declare const sessionRemove: (context: Context) => void;
export declare const sessionData: (context: Context) => SessionData;
export default function Session(options: SessionOptions): (context: Context) => Promise<Response | void>;
export {};
//# sourceMappingURL=session.d.ts.map