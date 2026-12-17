import { realpathSync } from 'node:fs';
import { dirname } from 'node:path';
export const entry = dirname(realpathSync(process.argv[1]));
export const methods = [
    // upper
    'GET',
    'QUERY',
    'HEAD',
    'OPTIONS',
    'TRACE',
    'PUT',
    'DELETE',
    'POST',
    'PATCH',
    'CONNECT',
    // lower
    'get',
    'query',
    'head',
    'options',
    'trace',
    'put',
    'delete',
    'post',
    'patch',
    'connect',
    // wild
    'ANY',
    'any'
    // '*'
];
//# sourceMappingURL=variables.js.map