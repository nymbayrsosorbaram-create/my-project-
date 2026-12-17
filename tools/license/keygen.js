// Лицензийн нууц (өгөгдлийн түлхүүр) үүсгэх – НЭГ УДАА. Гаралтыг репод бүү хадгал!
// Хэрэглээ: node tools/license/keygen.js /нууц/газар/license-secrets.json
const { randomBytes } = require('crypto');
const fs = require('fs');
const out = process.argv[2];
if (!out) { console.error('Гаралтын файлын замыг өгнө үү'); process.exit(1); }
if (fs.existsSync(out)) { console.error('Файл аль хэдийн байна – дарж бичихгүй:', out); process.exit(1); }
const secrets = {
  v: 2,
  created: new Date().toISOString(),
  owner: 'Зүүнбаян-Улаан сумын хүүхдийн цэцэрлэг',
  dataKey: randomBytes(32).toString('base64'),   // төлөвлөгөөний өгөгдлийг шифрлэх AES-256 түлхүүр
};
fs.writeFileSync(out, JSON.stringify(secrets, null, 1), { mode: 0o600 });
console.log('OK:', out);
