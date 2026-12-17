import { arrayBuffer, blob, json, text } from 'node:stream/consumers';
export default function Payload(options) {
    const parse = options?.parse ?? 'auto';
    const methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];
    return async (context) => {
        let payload;
        const hasBody = !context.request?.stream?.endAfterHeaders;
        if (!hasBody)
            return;
        const contentType = context.request.headers['content-type'] || '';
        if (methods.includes(context.request.method)) {
            if (parse === 'auto') {
                if (contentType.includes('application/json')) {
                    payload = await json(context.request);
                    console.log(payload);
                }
                else if (contentType.includes('application/x-www-form-urlencoded')) {
                    const body = await text(context.request);
                    payload = Object.fromEntries(new URLSearchParams(body));
                }
            }
            else if (parse === 'json') {
                payload = await json(context.request);
            }
            else if (parse === 'arrayBuffer') {
                payload = await arrayBuffer(context.request);
            }
            else if (parse === 'blob') {
                payload = await blob(context.request);
            }
            else if (parse === 'text') {
                payload = await text(context.request);
            }
        }
        context.define('payload', payload);
    };
}
//# sourceMappingURL=payload.js.map