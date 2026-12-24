import Forwarded from './handler/forwarded.ts';
import Defenders from './handler/defenders.ts';
import Normalize from './handler/normalize.ts';
import Payload from './handler/payload.ts';
import Session from './handler/session.ts';
import Cache from './handler/cache.ts';
import Cors from './handler/cors.ts';
import File from './handler/file.ts';

// import Messages from './message.ts';
// import * as Status from './status.ts';

import Server from './server.ts';
import Handler from './handler.ts';
import Context from './context.ts';

export {
    Forwarded,
    Forwarded as forwarded,
    Defenders,
    Defenders as defenders,
    Normalize,
    Normalize as normalize,
    Payload,
    Payload as payload,
    Session,
    Session as session,
    Cache,
    Cache as cache,
    File,
    File as file,
    Cors,
    Cors as cors,
    Server,
    Server as server,
    Handler,
    Handler as handler,
    Context,
    Context as context,
    // Status,
    // Status as status,
    // Messages,
    // Messages as messages,
};

export default {
    Forwarded,
    forwarded: Forwarded,
    Defenders,
    defenders: Defenders,
    Normalize,
    normalize: Normalize,
    Payload,
    payload: Payload,
    Session,
    session: Session,
    Cache,
    cache: Cache,
    File,
    file: File,
    Cors,
    cors: Cors,

    Server,
    server: Server,

    Handler,
    handler: Handler,

    Context,
    context: Context,

    // Status,
    // status: Status,

    // Messages,
    // messages: Messages,
} as const;
