import type { Body, Head, State } from './types.ts';
export type Context = ReturnType<typeof Context>;
export declare const Context: (request: Request) => {
    _: {
        request: Request;
        status: number;
        state: Map<any, any>;
        headers: Headers;
        method: string;
        url: URL;
        body: BodyInit | null;
    };
    readonly request: Request;
    readonly method: string;
    readonly state: State;
    readonly url: URL;
    status: number;
    get headers(): Headers;
    set headers(head: Head);
    get body(): BodyInit | null;
    set body(body: Body);
    end(status?: number, body?: Body, head?: Head): Response;
};
//# sourceMappingURL=context.d.ts.map