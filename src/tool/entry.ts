import { realpathSync } from 'node:fs';

/**
 * returns the entry path
 */
export default () => {
    return realpathSync(process.argv[1]);
};
