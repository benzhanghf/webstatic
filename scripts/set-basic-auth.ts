import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { authHashParam, fail, loadRoot, requireSite, runAws, parseFlags } from './common';

/** Visible prompt (username). */
function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

/** Hidden prompt (password) — raw mode, typed characters are not echoed. */
function promptHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      // No terminal (e.g. piped input) — fall back to a plain line read.
      const rl = createInterface({ input: process.stdin });
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer);
      });
      return;
    }
    process.stdout.write(question);
    const chars: string[] = [];
    process.stdin.setRawMode(true);
    process.stdin.resume();
    const onData = (chunk: Buffer): void => {
      const s = chunk.toString('utf8');
      if (s === '\r' || s === '\n') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', onData);
        process.stdout.write('\n');
        resolve(chars.join(''));
      } else if (s === '\u0003') {
        // Ctrl+C
        process.stdout.write('\n');
        process.exit(130);
      } else if (s === '\u007f' || s === '\b') {
        chars.pop();
      } else {
        chars.push(s);
      }
    };
    process.stdin.on('data', onData);
  });
}

function readStdinAll(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data.trim()));
    process.stdin.on('error', reject);
  });
}

async function main(): Promise<void> {
  const site = requireSite();
  const root = loadRoot();
  const flags = parseFlags(process.argv.slice(2));

  const user = typeof flags.user === 'string' ? flags.user : await prompt('Username: ');

  let password: string;
  if (flags['password-stdin'] === true) {
    password = await readStdinAll();
  } else {
    password = await promptHidden('Password: ');
    const confirm = await promptHidden('Confirm password: ');
    if (password !== confirm) fail('Passwords do not match.');
  }

  if (!user || !password) fail('Username and password are required.');
  if (/\s|:/.test(user)) fail('The username must not contain whitespace or a colon.');

  // Only the SHA-256 digest of "user:password" is stored — never the plaintext.
  const hash = createHash('sha256').update(`${user}:${password}`, 'utf8').digest('hex');
  const parameterName = authHashParam(root, site);

  console.log(`\nWriting SSM parameter ${parameterName} ...`);
  runAws([
    'ssm',
    'put-parameter',
    '--name',
    parameterName,
    '--type',
    'String',
    '--value',
    hash,
    '--overwrite',
  ]);

  console.log(`Preview credentials for "${site.name}" stored (hash only — the plaintext password was not saved anywhere).`);
  console.log(`Apply to the preview distribution with:  npm run site:deploy -- --site ${site.name}`);
  console.log('(CloudFront Functions pick up the new code at the edge within a few minutes.)');
}

await main();
