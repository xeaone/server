import { randomBytes } from 'node:crypto';

import { File, Normalize, Payload, Server, Session } from '../src/index.ts';

const users: Map<string, { id: string }> = new Map();

const normalize = Normalize();
const payload = Payload({ parse: 'json' });
const file = File({ spa: true, path: './examples/public' });

const session = Session({
    exclude: ['/sign-in', '/sign-up', '/', '/foo', '/notfound.html', '/bunny.mp4'],
    secret: randomBytes(64).toString('base64url')
});

const server = Server({
    port: 8080,
    key: '../key.pem',
    cert: '../cert.pem'
    // version: 2
});

// session.any('/*', true);
// session.get('/*', false);
// session.post('/sign-up', false);
// session.post('/sign-in', false);

server.use(normalize);
server.use(payload);
// server.use(session, 'get:/* | post:/sign-in, /sign-up');
server.use(session, [['GET', '/*'], ['POST', '/sign-in', 'sign-up' ]]);

server.post('/sign-up', (context) => {
    const { username, password } = context.payload;
    if (!username) return context.badRequest('username required');
    if (!password) return context.badRequest('password required');
    const id = crypto.randomUUID();
    users.set(`${username}${password}`, { id });
    context.ok('signed up');
});

server.post('/sign-out', (context) => {
    context.session.remove();
    // session.remove(context);
    context.ok('signed out');
});

server.post('/sign-in', (context) => {
    const { username, password } = context.payload;
    const user = users.get(`${username}${password}`);
    if (!user) return context.forbidden('credentials not valid');
    const data = { id: user.id };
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
