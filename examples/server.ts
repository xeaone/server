import { randomBytes } from 'node:crypto';

import { File, Normalize, Payload, Server, Session } from '../src/index.ts';

const users: Map<string, Record<string, number | string>> = new Map();

const normalize = Normalize();
const payload = Payload({ parse: 'json' });

const file = File({ spa: true, path: './examples/public' });

const session = Session({
    exclude: ['/sign-in', '/sign-up', '/'],
    secret: randomBytes(64).toString('base64url')
});

const server = Server({
    port: 8080,
    key: '../key.pem',
    cert: '../cert.pem'
    // key: await readFile(path.resolve(import.meta.dirname, '../key.pem')),
    // cert: await readFile(path.resolve(import.meta.dirname, '../cert.pem'))
});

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
    const { username, password } = context.payload;
    if (!username) return context.badRequest('username required');
    if (!password) return context.badRequest('password required');
    const id = `${username}${password}`;
    users.set(id, { id, username, password });
    context.ok('signed up');
});

server.post('/sign-out', (context) => {
    context.session.remove();
    // session.remove(context);
    context.ok('signed out');
});

server.post('/sign-in', (context) => {
    const { username, password } = context.payload;
    if (!users.has(`${username}${password}`)) return context.forbidden('credentials not valid');
    const created = Date.now();
    const expires = Date.now() + 3.6e6;
    const id = crypto.randomUUID();
    const data = { id, expires, created };
    context.session.create(data);
    // session.create(context, data);
    context.ok('signed in');
});

server.get('/error', () => {
    throw new Error('error');
});

server.get('*', file);

const result = await server.start();
console.log(result);

// console.log(`listening: ${port}`);
