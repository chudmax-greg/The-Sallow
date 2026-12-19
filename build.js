// Puts the pieces in src/ back together into Fifty_Winters.html, the file you play.
//   node build.js          build the game
//   node build.js --check  only say whether the game file matches src/
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = __dirname, OUT = path.join(root, 'Fifty_Winters.html');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const fail = m => { console.error('\nNOT BUILT. Your last working game file was left alone.\n' + m + '\n'); process.exit(1) };

const order = read('src/load-order.txt').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));

// every script must be listed once, and every listed script must exist
const found = [];
(function walk(d) { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) e.isDirectory() ? walk(d + '/' + e.name) : e.name.endsWith('.js') && found.push((d + '/' + e.name).slice('src/js/'.length)) })('src/js');
const missing = order.filter(f => !found.includes(f)), unlisted = found.filter(f => !order.includes(f)), twice = order.filter((f, i) => order.indexOf(f) !== i);
if (missing.length) fail('Listed in src/load-order.txt but not found: ' + missing.join(', '));
if (unlisted.length) fail('Not listed in src/load-order.txt: ' + unlisted.join(', '));
if (twice.length) fail('Listed twice in src/load-order.txt: ' + twice.join(', '));

// check each script for typing mistakes, then all of them together
// recordings in src/sounds go in as text, so the game stays one file you can open anywhere
const snd = path.join(root, 'src/sounds'), sounds = 'const SOUND_DATA={' + (fs.existsSync(snd) ? fs.readdirSync(snd).filter(f => f.endsWith('.mp3')).sort().map(f => JSON.stringify(f.slice(0, -4)) + ":'" + fs.readFileSync(path.join(snd, f)).toString('base64') + "'").join(',\n') : '') + '};\n';
const scripts = sounds + order.map(f => { let t = read('src/js/' + f); if (!t.endsWith('\n')) t += '\n'; try { new vm.Script(t, { filename: 'src/js/' + f }) } catch (e) { fail(String(e.stack).split('\n').slice(0, 5).join('\n')) } return t }).join('');
try { new vm.Script('{\n' + scripts + '}') } catch (e) { fail('The scripts clash with each other: ' + e.message) }

const page = read('src/page.html').replace(/\{\{(scripts|text:([^}]+)|base64:([^}]+))\}\}/g, (m, kind, text, b64) =>
  kind === 'scripts' ? scripts : text ? read(text) : fs.readFileSync(path.join(root, b64)).toString('base64'));
const game = Buffer.from(page.replace(/\n/g, '\r\n'), 'utf8');
const same = fs.existsSync(OUT) && fs.readFileSync(OUT).equals(game);

if (process.argv.includes('--check')) { console.log(same ? 'Fifty_Winters.html matches src/.' : 'Fifty_Winters.html is out of date. Run: node build.js'); process.exit(same ? 0 : 1) }
if (!same) { fs.writeFileSync(OUT + '.tmp', game); fs.renameSync(OUT + '.tmp', OUT) }
console.log(`Built Fifty_Winters.html from ${order.length} scripts and ${sounds.split('\n').length - 1} sounds${same ? ' (no changes)' : ''}.`);
