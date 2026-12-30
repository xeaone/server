import type { Handle } from '../types.js';
import type { Context } from '../context.ts';
type Exclude = [method: string, path: string, ...paths: string[]];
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
    validate?: Handle;
    forbidden?: Handle;
    unauthorized?: Handle;
}
export declare const sessionSymbol: unique symbol;
/**
 * Creates a signed cookie session
 * @param context
 * @param data
 */
export declare const sessionCreate: (context: Context, data: SessionData) => void;
/**
 * Remove the session cookie
 * @param context
 */
export declare const sessionRemove: (context: Context) => void;
export declare const sessionData: (context: Context) => SessionData;
export declare const Session: (options: SessionOptions) => (context: Context) => Promise<Response | void>;
export {};
//# sourceMappingURL=session.d.ts.map