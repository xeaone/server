type Merge<A, B> = Omit<A, keyof B> & B;

// The seed type C is carried alongside the accumulated A. `next` handlers see
// C & A, so they can reference seed properties (c.req) at the type level,
// while `run` still accepts any seed — C is fixed per chain definition, and
// run's parameter is checked against it.
type Handler<C, A> = {
    next: <R>(handle: (context: C & A) => R | Promise<R>) => Handler<C, Merge<A, Awaited<R>>>;
    run: (context: C) => Promise<C & A>;
};

interface Context {
    req: string;
    res: string;
    // req: Request;
    // res: Response;
    // url: URL;
}

const isRecord = (value: unknown): value is Record<PropertyKey, unknown> =>
    typeof value === 'object' && value !== null;

const chain = <C = Context>(): Handler<C, {}> => {
    const handles: Array<(context: any) => any> = [];

    const self = {
        next: (handle: (context: any) => any) => {
            handles.push(handle);
            return self;
        },
        run: async (context: any) => {
            for (const handle of handles) {
                const result = await handle(context);
                if (
                    result &&
                    context &&
                    result !== context &&
                    typeof result === 'object' &&
                    typeof context === 'object'
                ) {
                    Object.assign(context, result);
                }
            }
            return context;
        },
    };

    // The public Handler<C, A> type still grows the context type per `next`,
    // so call sites keep full inference; the runtime just uses the array.
    return self as unknown as Handler<C, {}>;
};

const result = chain()
    .next((c) => {
        return { n: 0 };
    })
    .next((c) => c.n++)
    .next((c) => ({ req: 'new' }))
    .run({ req: 'req', res: 'res' });

console.log(await result);

// type CTX = { req: Request; res: Response; next: () => void };

// const h = (handle: (ctx: CTX) => Promise<void> | void) => {
//     return (ctx: CTX) => {
//         return handle(ctx);
//     };
// };

// const me = (c) => { };
// const listen = (req: any, res: any) => {
//     const c = { req, res };

// };
