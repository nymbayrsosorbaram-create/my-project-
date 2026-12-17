// Лицензтэй түгээх хувилбар ба лицензийн менежер үүсгэх.
// Хэрэглээ: node tools/license/build.js <license-secrets.json | litsenz_menejer.html> <гаралтын хавтас>
//   → <хавтас>/tsetserleg_tolovlogoo.html  (түгээх, лиценз шаардана)
//   → <хавтас>/litsenz_menejer.html        (ЗӨВХӨН эзэмшигчид – лиценз олгох, бүртгэл)
// Менежер файлыг оролтоор өгвөл түүн доторх нууц ба олгосон лицензийн бүртгэл хадгалагдана.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { randomBytes, createCipheriv } = require('crypto');
const [secPath, outDir] = process.argv.slice(2);
if (!secPath || !outDir) { console.error('Хэрэглээ: node tools/license/build.js secrets.json|litsenz_menejer.html outDir'); process.exit(1); }
const raw = fs.readFileSync(secPath, 'utf8');
let sec, registry = [];
if (secPath.endsWith('.html')) {
  sec = JSON.parse(raw.match(/const SECRETS = (\{[\s\S]*?\});\n/)[1]);
  const r = raw.match(/const REGISTRY = (\[[\s\S]*?\]);\n/);
  if (r) registry = JSON.parse(r[1]);
} else sec = JSON.parse(raw);
if (!sec.groupKeys) throw new Error('Бүлгийн нууц түлхүүр (groupKeys) олдсонгүй – keygen.js-ээр шинээр үүсгэнэ үү');
sec.owner = sec.owner || 'Зүүнбаян-Улаан сумын хүүхдийн цэцэрлэг';

const root = path.resolve(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const DATA_RE = /<script id="plan-data" type="application\/json">([\s\S]*?)<\/script>/;
const CFG_RE = /<script id="license-pub" type="application\/json">null<\/script>/;
const m = html.match(DATA_RE);
if (!m || !CFG_RE.test(html)) throw new Error('index.html-д plan-data/license-pub олдсонгүй – эхлээд python3 tools/build.py');
const data = JSON.parse(m[1]);
// Бүлэг бүрийг өөрийн түлхүүрээр тусад нь шифрлэнэ
const groups = data.groups.map(g => {
  const key = sec.groupKeys[g.name];
  if (!key) throw new Error('Түлхүүр алга: ' + g.name);
  const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', Buffer.from(key, 'base64'), iv);
  const ct = Buffer.concat([cipher.update(zlib.gzipSync(Buffer.from(JSON.stringify(g), 'utf8'), { level: 9 })), cipher.final(), cipher.getAuthTag()]);
  return { name: g.name, iv: iv.toString('base64'), ct: ct.toString('base64') };
});
const { groups: _g, ...common } = data;
const payload = JSON.stringify({ licensed: { v: 3, common, groups } });
const cfg = JSON.stringify({ v: 3, owner: sec.owner });
const out = html
  .replace(DATA_RE, () => `<script id="plan-data" type="application/json">${payload}</script>`)
  .replace(CFG_RE, () => `<script id="license-pub" type="application/json">${cfg}</script>`);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'tsetserleg_tolovlogoo.html'), out);

const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8')
  .replace('/*__SECRETS__*/null', () => JSON.stringify({ v: 3, groupKeys: sec.groupKeys, owner: sec.owner }))
  .replace('/*__REGISTRY__*/[]', () => JSON.stringify(registry));
fs.writeFileSync(path.join(outDir, 'litsenz_menejer.html'), admin);
console.log('OK', (out.length / 1e6).toFixed(2) + 'MB', '→', outDir, '| бүртгэл:', registry.length);
