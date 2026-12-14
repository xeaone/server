import { File, Normalize, Payload, Server, Session } from '../src/index.ts';

import { randomBytes } from 'node:crypto';

const secret = randomBytes(64).toString('base64url');
const signature = randomBytes(64).toString('base64url');

const users: Map<string, Record<string, number | string>> = new Map();
const sessions: Map<string, Record<string, number | string>> = new Map();

const file = File({ spa: true, path: './examples/public' });

const payload = Payload();

const session = Session({
    secret,
    signature,
    validate(context) {
        const { id } = context.tool.session.data;
        if (!sessions.has(id)) return context.unauthorized();
    }
});

const normalize = Normalize();

const server = Server();

// payload.post('/*', true);
// normalize.any('/*', true);

// session.any('/*', true);
// session.get('/*', false);
// session.post('/sign-up', false);
// session.post('/sign-in', false);

server.use(normalize);
server.use(payload);
server.use(session);

server.post('/sign-up', (context) => {
    const { username, password } = context.tool.payload.data;
    if (!username) return context.badRequest('username required');
    if (!password) return context.badRequest('password required');
    const id = `${username}${password}`;
    users.set(id, { id, username, password });
    return context.ok('signed up');
});

server.post('/sign-out', async (context) => {
    const { id } = context.tool.session.data;
    sessions.delete(id);
    await context.tool.session.destroy();
    return context.ok('signed out');
});

server.post('/sign-in', async (context) => {
    const { username, password } = context.tool.payload.data;
    if (!users.has(`${username}${password}`)) return context.forbidden('credentials not valid');
    const created = Date.now();
    const expires = Date.now() + 3.6e6;
    const id = crypto.randomUUID();
    const session = { id, expires, created };
    sessions.set(id, session);
    await context.tool.session.create(session);
    return context.ok('signed in');
});

server.get('/error', () => {
    throw new Error('error');
});

server.get('*', file);

// console.log(`listening: ${port}`);
