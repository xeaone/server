import { realpathSync } from 'node:fs';
export const entryPath = () => {
    return realpathSync(process.argv[1]);
};
//# sourceMappingURL=tools.js.map