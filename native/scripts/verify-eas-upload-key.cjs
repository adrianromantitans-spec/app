const { execFileSync } = require('node:child_process');
const { X509Certificate } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');

const required = [
  'DIVZPLIT_UPLOAD_STORE_FILE',
  'DIVZPLIT_UPLOAD_STORE_PASSWORD',
  'DIVZPLIT_UPLOAD_KEY_ALIAS',
  'DIVZPLIT_UPLOAD_KEY_PASSWORD',
];
const missing = required.filter(name => !process.env[name]);
if (missing.length) {
  throw new Error('Set the existing Android upload credentials in the EAS preview environment: ' + missing.join(', '));
}
const keytool = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'keytool') : 'keytool';
const certificate = execFileSync(keytool, [
  '-exportcert', '-rfc', '-keystore', process.env.DIVZPLIT_UPLOAD_STORE_FILE,
  '-storepass:env', 'DIVZPLIT_UPLOAD_STORE_PASSWORD', '-alias', process.env.DIVZPLIT_UPLOAD_KEY_ALIAS,
], { stdio: ['ignore', 'pipe', 'pipe'] });
const expected = readFileSync(resolve(__dirname, '../../android/upload-certificate.pem'));
if (new X509Certificate(certificate).fingerprint256 !== new X509Certificate(expected).fingerprint256) {
  throw new Error('The EAS keystore does not match the existing DivZplit upload certificate.');
}
