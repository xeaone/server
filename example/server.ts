import { randomBytes } from 'node:crypto';

import {
    File,
    Normalize,
    Ok,
    Server,
    Payload,
    Session,
    payloadData,
    sessionCreate,
    sessionRemove,
} from '../src/index.ts';

const users: Map<string, { id: string }> = new Map();

const normalize = Normalize();
const payload = Payload({ parse: 'json' });
const file = File({ spa: true, path: './public' });

const session = Session({
    exclude: [
        ['get', '/*'],
        ['post', '/sign-in', '/sign-up'],
    ],
    secret: randomBytes(64).toString('base64url'),
});

const server = Server({
    port: 8080,
    // key: '../key.pem',
    // cert: '../cert.pem',
    // version: 2
});

// session.any('/*', true);
// session.get('/*', false);
// session.post('/sign-up', false);
// session.post('/sign-in', false);

server.use(normalize);
server.use(payload);
server.use(session);

server.add('POST', '/sign-up', async (context) => {
    const { username, password } = await payloadData(context);
    if (!username) return context.end(400, 'username required');
    if (!password) return context.end(400, 'password required');
    const id = crypto.randomUUID();
    users.set(`${username}${password}`, { id });
    return context.end(Ok, 'signed up');
});

server.add('POST', '/sign-out', (context) => {
    sessionRemove(context);
    return context.end(Ok, 'signed out');
});

server.add('POST', '/sign-in', async (context) => {
    const { username, password } = await payloadData(context);
    const user = users.get(`${username}${password}`);
    if (!user) return context.end(403, 'credentials not valid');
    const data = { id: user.id };
    sessionCreate(context, data);
    return context.end(Ok, 'signed in');
});

server.add('GET', '/error', () => {
    throw new Error('error');
});

server.add('GET', '/*', file);

await server.start();

console.log(`listening: http://127.0.0.1:${8080}`);
