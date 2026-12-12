const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const mode = process.argv[2] || 'start';
const forwardedArguments = process.argv.slice(3);

for (const fileName of ['.env', '.env.local', '.env.development', '.env.production']) {
  const filePath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(filePath)) continue;

  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^["']|["']$/g, '');
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

const mappings = {
  APP_FIREBASE: 'REACT_APP_FIREBASE_API_KEY',
  FIREBASE_AUTH: 'REACT_APP_FIREBASE_AUTH_DOMAIN',
  FIREBASE_DATABASE_URL: 'REACT_APP_FIREBASE_DATABASE_URL',
  FIREBASE_PROJECT_ID: 'REACT_APP_FIREBASE_PROJECT_ID',
  FIREBASE_STORAGE_BUCKET: 'REACT_APP_FIREBASE_STORAGE_BUCKET',
  FIREBASE_MESSAGING_SENDER_ID: 'REACT_APP_FIREBASE_MESSAGING_SENDER_ID',
  FIREBASE_APP_ID: 'REACT_APP_FIREBASE_APP_ID',
};

for (const [source, target] of Object.entries(mappings)) {
  if (process.env[source]) process.env[target] = process.env[source];
}

const script = path.join(process.cwd(), 'node_modules', 'react-scripts', 'scripts', `${mode}.js`);
const result = spawnSync(process.execPath, [script, ...forwardedArguments], {
  stdio: 'inherit',
  env: process.env,
});

process.exit(result.status === null ? 1 : result.status);
