import {existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const [command, ...args] = process.argv.slice(2);
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = existsSync(chrome) ? ['--browser-executable=' + chrome] : [];
const result = spawnSync(process.execPath,
  ['node_modules/@remotion/cli/remotion-cli.js', command, 'src/index.jsx', ...args, ...browser],
  {stdio: 'inherit'});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
