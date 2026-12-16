import type Context from './context.ts';
type SameSite = 'Strict' | 'Lax' | 'None';
type Callback = (context: Context) => Promise<void> | void;
declare module './context.ts' {
    export default interface Context {
        session: {
            data: Record<string, string>;
        };
    }
}
interface Options {
    secret: string;
    signature: string;
    name?: string;
    expiration?: number;
    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: SameSite;
    validate?: Callback;
    forbidden?: Callback;
    unauthorized?: Callback;
}
export default function Session(options: Options): ((context: Context) => Promise<void>) & {
    create: (context: Context, data: Record<string, unknown>) => Promise<void>;
    destroy: (context: Context) => void;
    data: (context: Context) => any;
};
export {};
//# sourceMappingURL=session.1.d.ts.map