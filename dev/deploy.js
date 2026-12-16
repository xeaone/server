import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile } from 'node:fs/promises';
const run = promisify(execFile);
const [release] = process.argv.slice(2);
if (!release)
    throw new Error('release required');
const p = JSON.parse(await readFile('package.json', 'utf8'));
const parts = p.version.split('.').map(Number);
if (release === 'major') {
    parts[0]++;
    parts[1] = 0;
    parts[2] = 0;
}
else if (release === 'minor') {
    parts[1]++;
    parts[2] = 0;
}
else if (release === 'patch')
    parts[2]++;
else
    throw new Error('release must be major, minor, or patch');
const version = parts.join('.');
p.version = version;
await writeFile('package.json', JSON.stringify(p, null, '    '));
await run('npm', ['run', 'build']);
await run('git', ['commit', '-a', '-m', version]);
await run('git', ['push']);
await run('git', ['tag', version]);
await run('git', ['push', '--tag']);
await run('npm', ['publish', '--access', 'public']);
//# sourceMappingURL=deploy.js.map