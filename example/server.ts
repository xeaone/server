import { randomBytes } from 'node:crypto';

import { File, Normalize, Payload, Server, Session } from '../src/index.ts';
import { payloadData } from '../src/handler/payload.ts';
import { sessionCreate, sessionRemove } from '../src/handler/session.ts';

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
    if (!username) return context.badRequest('username required');
    if (!password) return context.badRequest('password required');
    const id = crypto.randomUUID();
    users.set(`${username}${password}`, { id });
    return context.ok('signed up');
});

server.add('POST', '/sign-out', (context) => {
    sessionRemove(context);
    return context.ok('signed out');
});

server.add('POST', '/sign-in', async (context) => {
    const { username, password } = await payloadData(context);
    const user = users.get(`${username}${password}`);
    if (!user) return context.forbidden('credentials not valid');
    const data = { id: user.id };
    sessionCreate(context, data);
    return context.ok('signed in');
});

server.add('GET', '/error', () => {
    throw new Error('error');
});

server.add('GET', '/*', file);

await server.start();

console.log(`listening: https://127.0.0.1:${8080}`);
