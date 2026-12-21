import type Context from '../context.ts';
import type { Exclude } from '../types.ts';
type SameSite = 'Strict' | 'Lax' | 'None';
type Callback = (context: Context) => Promise<void> | void;
type Data = Record<string, any>;
declare module '../context.ts' {
    export default interface Context {
        session: {
            readonly data: Data;
            remove: () => void;
            create: (data: Data) => void;
        };
    }
}
interface Options {
    secret: string;
    name?: string;
    exclude?: Exclude[];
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
    create: (context: Context, data: Data) => void;
    remove: (context: Context) => void;
    data: (context: Context) => Data;
};
export {};
//# sourceMappingURL=session.d.ts.map