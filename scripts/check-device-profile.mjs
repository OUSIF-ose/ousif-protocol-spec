import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const schema = read('schemas/device-profile.schema.json');
const example = read('examples/device-profile.ugv.json');
const ajv = new Ajv2020({ allErrors: true, strict: true });
const validate = ajv.compile(schema);
if (!validate(example)) {
  console.error(validate.errors);
  throw new Error('Device Profile example does not satisfy the schema');
}
const negativeCases = [
  ['missing local safety', (value) => { delete value.safety.local_safety; }],
  ['unknown action', (value) => { value.capabilities.actions = ['fly.custom']; }],
  ['credential field enabled', (value) => { value.security.credential_fields_allowed = true; }],
];
for (const [name, mutate] of negativeCases) {
  const candidate = structuredClone(example);
  mutate(candidate);
  if (validate(candidate)) throw new Error(`Negative Device Profile case was accepted: ${name}`);
  console.log(`REJECTED ${name}`);
}
console.log('PASS Device Profile: Draft 2020-12 schema, complete UGV example and 3 negative cases.');
