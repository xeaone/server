import { strict as assert } from 'node:assert';
import { connect } from 'node:http2';
import test from 'node:test';

import { Payload, Server } from '../src/index.ts';

const url = 'http://127.0.0.1:8000';
const options = { secure: false, port: 8000 };

async function request(method: string, body?: string): Promise<{ status: number | undefined; text: string }> {
    const client = connect(url);
    const stream = client.request({ ':method': method, ':path': '/' });
    const chunks: Buffer[] = [];
    const response = new Promise<{ status: number | undefined; text: string }>((resolve, reject) => {
        stream.on('response', (headers) => {
            stream.on('data', (chunk: Buffer) => chunks.push(chunk));
            stream.on('end', () => {
                client.close();
                resolve({
                    status: headers[':status'] as number | undefined,
                    text: Buffer.concat(chunks).toString()
                });
            });
        });
        stream.on('error', reject);
    });
    stream.end(body);
    return response;
}

test('start server', async () => {
    const server = Server(options);
    await server.start();
    await server.stop();
});

test('get', async () => {
    const server = Server(options);

    server.get('/', (context) => context.ok());

    await server.start();
    const result = await request('GET');
    await server.stop();

    assert(result.status === 200);
});

test('post', async () => {
    const body = JSON.stringify({ hello: 'world' });

    const payload = Payload({ parse: 'json' });
    const server = Server(options);

    server.use(payload);
    server.post('/', (context) => context.ok(context.payload));

    await server.start();
    const result = await request('POST', body);
    await server.stop();

    assert(result.status === 200);
    assert(result.text === body);
});
