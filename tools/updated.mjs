// Regenerates updated.json: the last commit date of every page, from git history.
// Run from the repository root: node tools/updated.mjs
import { execSync } from 'node:child_process';
import { writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const pages = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules' || name === 'tools') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (name.endsWith('.html')) pages.push(relative(root, p));
  }
}
walk(root);

const monthsHi = ['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
const monthsEn = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function isoFor(file) {
  try {
    return execSync(`git log -1 --format=%cI -- "${file}"`, { encoding: 'utf8' }).trim();
  } catch { return ''; }
}
function parts(iso) {
  const d = new Date(iso);
  const ist = new Date(d.getTime() + 5.5 * 3600 * 1000);
  let h = ist.getUTCHours();
  const ampm = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  const m = String(ist.getUTCMinutes()).padStart(2, '0');
  return {
    day: ist.getUTCDate(),
    mi: ist.getUTCMonth(),
    year: ist.getUTCFullYear(),
    time: `${h}:${m} ${ampm}`,
  };
}

const out = {};
for (const file of pages.sort()) {
  const iso = isoFor(file);
  if (!iso) continue;
  const p = parts(iso);
  const key = '/' + file.replace(/index\.html$/, '').replace(/\\/g, '/');
  out[key] = {
    hi: `${p.day} ${monthsHi[p.mi]} ${p.year}, ${p.time} IST`,
    en: `${p.day} ${monthsEn[p.mi]} ${p.year}, ${p.time} IST`,
  };
}
writeFileSync(join(root, 'updated.json'), JSON.stringify({ generated: new Date().toISOString(), pages: out }, null, 1) + '\n');
console.log('wrote updated.json with', Object.keys(out).length, 'pages');
