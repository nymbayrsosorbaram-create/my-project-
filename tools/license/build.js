// Лицензтэй түгээх хувилбар ба лицензийн менежер үүсгэх.
// Хэрэглээ: node tools/license/build.js <license-secrets.json> <гаралтын хавтас>
//   → <хавтас>/tsetserleg_tolovlogoo.html  (түгээх, лиценз шаардана)
//   → <хавтас>/litsenz_menejer.html        (ЗӨВХӨН эзэмшигчид – түлхүүр олгох)
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { randomBytes, createCipheriv } = require('crypto');
const [secPath, outDir] = process.argv.slice(2);
if (!secPath || !outDir) { console.error('Хэрэглээ: node tools/license/build.js secrets.json outDir'); process.exit(1); }
// Нууц түлхүүрийг license-secrets.json эсвэл litsenz_menejer.html (SECRETS дотор) аль алинаас уншина
const raw = fs.readFileSync(secPath, 'utf8');
const sec = secPath.endsWith('.html')
  ? { owner: 'Зүүнбаян-Улаан сумын хүүхдийн цэцэрлэг', ...JSON.parse(raw.match(/const SECRETS = (\{[\s\S]*?\});\n/)[1]) }
  : JSON.parse(raw);
const root = path.resolve(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const DATA_RE = /<script id="plan-data" type="application\/json">([\s\S]*?)<\/script>/;
const PUB_RE = /<script id="license-pub" type="application\/json">null<\/script>/;
const m = html.match(DATA_RE);
if (!m || !PUB_RE.test(html)) throw new Error('index.html-д plan-data/license-pub олдсонгүй – эхлээд python3 tools/build.py');
const plain = Buffer.from(JSON.stringify(JSON.parse(m[1])), 'utf8');
const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm', Buffer.from(sec.dataKey, 'base64'), iv);
const ct = Buffer.concat([cipher.update(zlib.gzipSync(plain, { level: 9 })), cipher.final(), cipher.getAuthTag()]);
const payload = JSON.stringify({ licensed: { v: 1, gzip: true, iv: iv.toString('base64'), ct: ct.toString('base64') } });
const out = html
  .replace(DATA_RE, () => `<script id="plan-data" type="application/json">${payload}</script>`)
  .replace(PUB_RE, () => `<script id="license-pub" type="application/json">${JSON.stringify(sec.publicJwk)}</script>`);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'tsetserleg_tolovlogoo.html'), out);

const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8')
  .replace('/*__SECRETS__*/null', () => JSON.stringify({ privateJwk: sec.privateJwk, publicJwk: sec.publicJwk, dataKey: sec.dataKey, owner: sec.owner }));
fs.writeFileSync(path.join(outDir, 'litsenz_menejer.html'), admin);
console.log('OK', (out.length / 1e6).toFixed(2) + 'MB', '→', outDir);
