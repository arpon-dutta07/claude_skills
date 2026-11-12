// Runs the site's dev server for the capture, with its database and relay blanked, so nothing touches production.
// Empty values stop .env.local filling them in. Set SITE and BLANK from the site's own env names, never from its values.
//   node scripts/site-dev.mjs      (start it with run_in_background, or as a .claude/launch.json entry)
import { spawn } from 'node:child_process';

const SITE = 'E:/WEBDEV PROJECTS/<site folder>';
const BLANK = ['MONGODB_URI', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'TURN_SERVER', 'TURN_USERNAME', 'TURN_PASSWORD'];
const PORT = 5270;

const env = { ...process.env, ...Object.fromEntries(BLANK.map((k) => [k, ''])) };
const p = spawn('npm', ['run', 'dev', '--', '--port', String(PORT)], { cwd: SITE, env, stdio: 'inherit', shell: true });
p.on('exit', (c) => process.exit(c ?? 0));
