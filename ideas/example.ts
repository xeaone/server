// import Handler from '../src/handler.ts';
import Server from '../src/server.ts';

// const handle = Handler('any', '/*', (c) => {});

const serve = Server({
    port: 8080,
});

// serve.use(handle);

serve.add('any', '/*', (context) => {
    context.body = 'hello world';
    return context.response;
});

await serve.start();

console.log('listening');
