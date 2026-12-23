import Handler from './handler.ts';
import Server from './server.ts';

const handle = Handler('any', '/*', (c) => {});

const serve = Server();

serve.use(handle);

serve.add('any', '/*', (c) => {
    // do stuff
});

await serve.start();
