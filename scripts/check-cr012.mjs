import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const mapping = read('mappings/cr012-topic-migration.json');
const schema = read('schemas/topic-migration.schema.json');
const messages = read('examples/cr012/messages.json');
const cases = read('examples/cr012/cases.json');
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

check(schema.$schema === 'https://json-schema.org/draft/2020-12/schema', 'Schema must use JSON Schema 2020-12');
check(schema.properties.cr.const === 'CR-012', 'Schema CR identifier mismatch');
check(mapping.$schema === '../schemas/topic-migration.schema.json', 'Mapping schema link mismatch');
check(mapping.cr === 'CR-012' && mapping.status === 'REVIEW_CANDIDATE', 'Mapping review identity mismatch');
check(mapping.source.pattern === 'ousif/v1/{tenant_id}/{device_id}/{channel}/{direction}', 'Legacy source pattern mismatch');
check(mapping.target.pattern === 'ousif/{tenant_id}/{device_type}/{device_id}/{message_type}/{direction}', 'Blueprint target pattern mismatch');
check(mapping.control_policy.dual_write === 'FORBIDDEN', 'Control dual-write must be forbidden');
check(mapping.control_policy.publication_allowed === false, 'Reference mapping must not permit publication');
check(mapping.channel_map.requests.resolution === 'REJECT', 'Requests must require a separate profile');
check(mapping.channel_map.drc.resolution === 'REJECT', 'DRC must require a separate profile');
check(mapping.preservation.fields.includes('transaction_id'), 'Transaction preservation missing');
check(mapping.preservation.fields.includes('occurred_at'), 'Original occurrence time preservation missing');
check(mapping.preservation.fields.includes('signature'), 'Signature preservation missing');
check(messages.messages.length === 5, 'Expected five full positive message fixtures');
check(cases.cases.length === 23, 'Expected 23 positive and negative cases');

const messageIds = new Set(messages.messages.map((item) => item.id));
check(messageIds.size === messages.messages.length, 'Message identifiers must be unique');
const caseIds = new Set(cases.cases.map((item) => item.id));
check(caseIds.size === cases.cases.length, 'Case identifiers must be unique');
for (const testCase of cases.cases) {
  check(messageIds.has(testCase.message), `${testCase.id}: message reference missing`);
  if (testCase.id.startsWith('P')) check(!testCase.expected_error, `${testCase.id}: positive case cannot expect an error`);
  if (testCase.id.startsWith('N')) check(Boolean(testCase.expected_error), `${testCase.id}: negative error code missing`);
}
for (const message of messages.messages) {
  const envelope = message.envelope;
  for (const field of mapping.preservation.fields) {
    check(Object.hasOwn(envelope, field), `${message.id}: envelope field missing: ${field}`);
  }
  check(message.device.profile_id && message.device.profile_version, `${message.id}: profile binding missing`);
  check(message.expected.target_topic.includes(`/${message.device.device_type}/`), `${message.id}: target device type mismatch`);
}

if (failures.length) {
  console.error(failures.map((item) => `FAIL ${item}`).join('\n'));
  process.exit(1);
}
console.log(`PASS CR-012 artifacts: mapping schema, ${messages.messages.length} full messages, ${cases.cases.length} cases and safety invariants.`);
