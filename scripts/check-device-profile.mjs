// Validates Device Profiles against schemas/device-profile.schema.json.
//   npm run check:device-profile                      the examples in this repository and the negative cases
//   npm run check:device-profile -- my-profile.json   one or more of your own files
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(read('schemas/device-profile.schema.json'));

// What the common mistakes mean, in the words of the integration manuals.
const HINTS = [
  [/^\/capabilities\/actions/, '真机目前只读，capabilities.actions 只能写 ["status.query"] / a physical test device declares only status.query'],
  [/^\/integration/, '真机须填写 integration：stage、vendor_sdk、onsite_stop；模拟设备不写这一段 / required for a physical test device only'],
  [/^\/interfaces\/endpoint/, '真机的 endpoint 写设备在边缘主机上看到的地址，不能以 sim: 开头 / use the device address, not a sim: address'],
  [/^\/security/, '真机写 API_KEY、UNSIGNED_TEST、TEST_UNTRUSTED；模拟设备写 SIMULATED、UNSIGNED_SIMULATION、SIMULATED_UNTRUSTED / the three security values must match'],
  [/^\/performance/, 'performance 的键带单位（如 max_speed_m_s），值必须是数字 / keys carry the unit and values are numbers'],
  [/^\/profile_version/, '真机的 profile_version 写 1.1.0 / a physical test device uses 1.1.0'],
];
export function explain(errors) {
  const lines = new Set();
  for (const error of errors) {
    if (error.keyword === 'if') continue;
    const at = error.instancePath || (error.params?.missingProperty ? `/${error.params.missingProperty}` : '/');
    const detail = error.params?.allowedValues ? `: ${error.params.allowedValues.join(', ')}`
      : error.params?.additionalProperty ? `: ${error.params.additionalProperty}`
      : 'allowedValue' in (error.params ?? {}) ? `: ${JSON.stringify(error.params.allowedValue)}` : '';
    const message = error.keyword === 'false schema' ? 'must not be present' : error.message;
    const hint = HINTS.find(([pattern]) => pattern.test(at))?.[1];
    lines.add(`${at} ${message}${detail}${hint ? `\n      ${hint}` : ''}`);
  }
  return [...lines];
}

const files = process.argv.slice(2);
if (files.length) {
  let failed = 0;
  for (const file of files) {
    let profile;
    try { profile = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')); } catch (error) { console.error(`FAIL ${file}: ${error.message}`); failed += 1; continue; }
    if (validate(profile)) { console.log(`PASS ${file}: ${profile.device.device_id}, ${profile.security.trust_state}`); continue; }
    failed += 1;
    console.error(`FAIL ${file}\n${explain(validate.errors).map((line) => `    ${line}`).join('\n')}`);
  }
  process.exit(failed ? 1 : 0);
}

const examples = fs.readdirSync(path.join(root, 'examples')).filter((name) => /^device-profile\..+\.json$/.test(name)).sort();
for (const name of examples) {
  if (!validate(read(`examples/${name}`))) {
    console.error(`FAIL examples/${name}\n${explain(validate.errors).join('\n')}`);
    process.exit(1);
  }
}

const simulated = read('examples/device-profile.ugv.json');
const physical = read('examples/device-profile.agibot-d1-ultra.json');
const negativeCases = [
  [simulated, 'missing local safety', (value) => { delete value.safety.local_safety; }],
  [simulated, 'unknown action', (value) => { value.capabilities.actions = ['fly.custom']; }],
  [simulated, 'credential field enabled', (value) => { value.security.credential_fields_allowed = true; }],
  [simulated, 'simulated device with an integration section', (value) => { value.integration = physical.integration; }],
  [simulated, 'simulated device signed as a test device', (value) => { value.security.profile_signature = 'UNSIGNED_TEST'; }],
  [physical, 'physical device that declares a motion action', (value) => { value.capabilities.actions = ['status.query', 'robot.stand']; }],
  [physical, 'physical device without an on-site stop', (value) => { delete value.integration.onsite_stop; }],
  [physical, 'physical device without the integration section', (value) => { delete value.integration; }],
  [physical, 'physical device with a simulated endpoint', (value) => { value.interfaces.endpoint = 'sim://d1'; }],
  [physical, 'physical device with a simulated identity', (value) => { value.security.identity_mode = 'SIMULATED'; }],
  [physical, 'physical device on profile version 1.0.0-draft', (value) => { value.profile_version = '1.0.0-draft'; }],
];
for (const [base, name, mutate] of negativeCases) {
  const candidate = structuredClone(base);
  mutate(candidate);
  if (validate(candidate)) throw new Error(`Negative Device Profile case was accepted: ${name}`);
  console.log(`REJECTED ${name}`);
}
console.log(`PASS Device Profile: Draft 2020-12 schema, ${examples.length} complete examples and ${negativeCases.length} negative cases.`);
