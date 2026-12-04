// Лицензийн нууц түлхүүр үүсгэх (НЭГ УДАА). Гаралтыг репод бүү хадгал!
// Хэрэглээ: node tools/license/keygen.js /нууц/газар/license-secrets.json
const { generateKeyPairSync, randomBytes } = require('crypto');
const fs = require('fs');
const out = process.argv[2];
if (!out) { console.error('Гаралтын файлын замыг өгнө үү'); process.exit(1); }
if (fs.existsSync(out)) { console.error('Файл аль хэдийн байна – дарж бичихгүй:', out); process.exit(1); }
const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const secrets = {
  created: new Date().toISOString(),
  owner: 'Зүүнбаян-Улаан сумын хүүхдийн цэцэрлэг',
  publicJwk: publicKey.export({ format: 'jwk' }),
  privateJwk: privateKey.export({ format: 'jwk' }),
  dataKey: randomBytes(32).toString('base64'),   // өгөгдлийг шифрлэх AES-256 түлхүүр (лиценз бүрт орно)
};
fs.writeFileSync(out, JSON.stringify(secrets, null, 1), { mode: 0o600 });
console.log('OK:', out);
