// Locks the database to one Google account, builds the app and publishes it to your Firebase project.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';

process.chdir(import.meta.dirname);
const major = Number(process.versions.node.split('.')[0]);
const firebase = 'firebase-tools@' + (major >= 22 ? '16.0.1' : '15.40.0'); // version 16 needs Node 22
const run = (cmd, ...args) =>
  spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' }).status === 0;

const project = /projectId:\s*['"]([a-z0-9-]+)['"]/.exec(
  fs.readFileSync('public/config.js', 'utf8').replace(/^\s*\/\/.*$/gm, ''),
)?.[1];
if (!project) {
  console.log('Add your firebaseConfig to public/config.js first.');
  process.exit(1);
}

const input = createInterface({ input: process.stdin, output: process.stdout });
let email = '';
while (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email)) {
  email = (await input.question('Google account that may use the planner: ')).trim().toLowerCase();
}
input.close();

const rules = fs.readFileSync('firestore.rules.example', 'utf8');
fs.writeFileSync('firestore.rules', rules.replace('you@example.com', email));
fs.writeFileSync('.firebaserc', JSON.stringify({ projects: { default: project } }));
const config = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
config.hosting = { ...config.hosting, site: project };
fs.writeFileSync('firebase.local.json', JSON.stringify(config, null, 2));

const deploy = () =>
  run('npx', '-y', firebase, 'deploy', '--config', 'firebase.local.json', '--only', 'firestore:rules,hosting');
const ok =
  run('npm', 'install') &&
  run('npm', 'run', 'build') &&
  run('npx', '-y', firebase, 'login') &&
  (deploy() || (run('npx', '-y', firebase, 'login', '--reauth') && deploy()));
console.log(ok ? `\nDone! Open https://${project}.firebaseapp.com` : '\nPublishing did not finish. See the message above.');
process.exit(ok ? 0 : 1);
