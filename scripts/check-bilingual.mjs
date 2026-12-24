import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

const targetTopic = 'ousif/{tenant_id}/{device_type}/{device_id}/{message_type}/{direction}';
const legacyTopic = 'ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}';
const pairs = [
  {
    zh: 'README.md', en: 'README.en.md',
    shared: ['TEST_UNTRUSTED', 'UNSIGNED_TEST', 'API_KEY', 'onsite_stop', 'vendor_sdk', 'npm run check:device-profile', 'CC BY 4.0', 'Apache-2.0', 'L0–L3', 'Level 1', 'Level 2', 'Level 3', 'ACCEPTED', 'SUCCEEDED', 'COMPLETED', targetTopic, legacyTopic, 'result=0', 'Open Unmanned Systems Interconnection Framework', 'Open Unmanned Systems Interface Framework', 'CR-014', 'schemas/device-profile.schema.json', 'examples/device-profile.ugv.json', 'scripts/check-device-profile.mjs', 'Ajv'],
    zhTerms: ['修订版蓝本基线', '文件地图', '本草案修正的冲突', '命令、属性、事件', '当前校验', '参与修订', '完整英文版'],
    enTerms: ['Revised-blueprint baseline', 'File map', 'Conflicts resolved by this draft', 'commands, attributes and events', 'Current validation', 'Contribute to a revision', 'full English translation'],
  },
  {
    zh: 'MIGRATION.md', en: 'MIGRATION.en.md',
    shared: ['D0–D3', 'DATA_L0–DATA_L3', 'GREEN / YELLOW / RED / UNKNOWN', 'SUCCEEDED / FAILED / CANCELLED / ABORTED / EXPIRED', 'google.protobuf.Timestamp', 'simulation=true', 'result=0', targetTopic, legacyTopic, 'CAP-L*', 'DATA-L*', 'CERT-L*', 'RISK-*', 'SHA-256', '0-RTT'],
    zhTerms: ['数据分级与风险分离', '命令事务', 'Topic 与版本', '统一信封', '安全算法与遗留文本', '模拟与实机证据', '完整英文版'],
    enTerms: ['Separate data levels from risk', 'Command transactions', 'Topics and versions', 'Unified envelope', 'Security algorithms and legacy wording', 'Simulated and live-device evidence', 'full English translation'],
  },
];

for (const pair of pairs) {
  const zh = read(pair.zh);
  const en = read(pair.en);
  check(zh.includes(`](${pair.en})`), `${pair.zh}: reciprocal link to ${pair.en} is missing`);
  check(en.includes(`](${pair.zh})`), `${pair.en}: reciprocal link to ${pair.zh} is missing`);
  check(en.includes('working source of truth'), `${pair.en}: source-of-truth statement is missing`);
  for (const token of pair.shared) {
    check(zh.includes(token), `${pair.zh}: shared token missing: ${token}`);
    check(en.includes(token), `${pair.en}: shared token missing: ${token}`);
  }
  for (const term of pair.zhTerms) check(zh.includes(term), `${pair.zh}: required section or term missing: ${term}`);
  for (const term of pair.enTerms) check(en.includes(term), `${pair.en}: required section or term missing: ${term}`);
  check(!zh.includes('L0–D3') && !en.includes('L0–D3'), `${pair.zh}/${pair.en}: invalid range L0–D3 found`);
  console.log(`CHECKED ${pair.zh} <-> ${pair.en}: ${pair.shared.length} shared tokens`);
}

const asyncApi = read('asyncapi.yaml');
check(asyncApi.includes(`address: ${targetTopic}`), 'asyncapi.yaml: revised-blueprint target topic missing');
check(asyncApi.includes('device_type:') && asyncApi.includes('message_type:'), 'asyncapi.yaml: target topic parameters missing');
check(!asyncApi.includes(`address: ${legacyTopic}`), 'asyncapi.yaml: legacy topic must not remain the target address');

if (failures.length) {
  console.error(failures.map((item) => `FAIL ${item}`).join('\n'));
  process.exit(1);
}
console.log('PASS bilingual protocol documentation and AsyncAPI: blueprint baseline, migration, evidence and safety semantics are aligned.');
