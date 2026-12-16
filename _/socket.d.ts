import type Context from './context.ts';
import { Plugin } from './plugin.ts';
type Open = (ws: WebSocket, ev: Event) => void;
type Close = (ws: WebSocket, ev: CloseEvent) => void;
type Message = (ws: WebSocket, ev: MessageEvent) => void;
type Error = (ws: WebSocket, ev: Event | ErrorEvent) => void;
export default class Socket extends Plugin {
    #private;
    open(open: Open): void;
    close(close: Close): void;
    error(error: Error): void;
    message(message: Message): void;
    handle(context: Context): Response | undefined;
}
export {};
//# sourceMappingURL=socket.d.ts.map