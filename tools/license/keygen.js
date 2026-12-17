// Лицензийн нууц (өгөгдлийн түлхүүр) үүсгэх – НЭГ УДАА. Гаралтыг репод бүү хадгал!
// Хэрэглээ: node tools/license/keygen.js /нууц/газар/license-secrets.json
const { randomBytes } = require('crypto');
const fs = require('fs');
const out = process.argv[2];
if (!out) { console.error('Гаралтын файлын замыг өгнө үү'); process.exit(1); }
if (fs.existsSync(out)) { console.error('Файл аль хэдийн байна – дарж бичихгүй:', out); process.exit(1); }
const GROUPS = ['БАГА', 'ДУНД', 'АХЛАХ', 'БЭЛТГЭЛ'];
const secrets = {
  v: 3,
  created: new Date().toISOString(),
  owner: 'Зүүнбаян-Улаан сумын хүүхдийн цэцэрлэг',
  // Бүлэг бүрийн өгөгдлийг тусдаа AES-256 түлхүүрээр шифрлэнэ (лицензэд зөвхөн зөвшөөрсөн бүлгийнх орно)
  groupKeys: Object.fromEntries(GROUPS.map(g => [g, randomBytes(32).toString('base64')])),
};
fs.writeFileSync(out, JSON.stringify(secrets, null, 1), { mode: 0o600 });
console.log('OK:', out);
