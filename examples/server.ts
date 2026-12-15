import { randomBytes } from 'node:crypto';

import { File, Normalize, Payload, Server, Session } from '../src/index.ts';

const users: Map<string, Record<string, number | string>> = new Map();
const sessions: Map<string, Record<string, number | string>> = new Map();

const normalize = Normalize();
const payload = Payload();

const file = File({ spa: true, path: './examples/public' });

const session = Session({
    secret: randomBytes(64).toString('base64url'),
    signature: randomBytes(64).toString('base64url'),
    validate(context) {
        const { id } = context.tool.session.data;
        if (!sessions.has(id)) return context.unauthorized();
    }
});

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
    // const { id } = context.tool.session.data;
    // const { id } = session.read(context);
    // sessions.delete(id);
    context.session.destroy();
    session.destroy(context);
    // await context.tool.session.destroy();
    return context.ok('signed out');
});

server.post('/sign-in', async (context) => {
    const { username, password } = context.tool.payload.data;
    if (!users.has(`${username}${password}`)) return context.forbidden('credentials not valid');
    const created = Date.now();
    const expires = Date.now() + 3.6e6;
    const id = crypto.randomUUID();
    const data = { id, expires, created };
    sessions.set(id, data);
    // await context.tool.session.create(session);
    await session.create(context, data);
    return context.ok('signed in');
});

server.get('/error', () => {
    throw new Error('error');
});

server.get('*', file);

// console.log(`listening: ${port}`);
