import { Plugin } from './plugin.js';
export default class Socket extends Plugin {
    #open;
    #close;
    #error;
    #message;
    open(open) {
        this.#open = open;
    }
    close(close) {
        this.#close = close;
    }
    error(error) {
        this.#error = error;
    }
    message(message) {
        this.#message = message;
    }
    handle(context) {
        const { request } = context;
        const { headers } = request;
        if (headers.get('upgrade')) {
            if (headers.get('upgrade') !== 'websocket') {
                return new Response('unsupported upgrade header', { status: 500 });
            }
            const { socket: ws, response } = Deno.upgradeWebSocket(request);
            if (this.#open)
                ws.onopen = this.#open?.bind(null, ws);
            if (this.#close)
                ws.onclose = this.#close?.bind(null, ws);
            if (this.#error)
                ws.onerror = this.#error?.bind(null, ws);
            if (this.#message)
                ws.onmessage = this.#message?.bind(null, ws);
            return response;
        }
    }
}
//# sourceMappingURL=socket.js.map