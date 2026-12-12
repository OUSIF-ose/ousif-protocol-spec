// Every operation declares the responses that the shared request handling can return,
// and the MQTT transport profile keeps the version registered in package.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const document = YAML.parse(read('openapi.yaml'), { uniqueKeys: true });
const asyncapi = YAML.parse(read('asyncapi.yaml'), { uniqueKeys: true });
const packageJson = JSON.parse(read('package.json'));

// 429 applies to every operation; 401 to every operation that accepts an API key; 400 to every
// tenant-scoped operation; 413 to every operation with a request body.
const SHARED = { 400: 'BadRequest', 401: 'Unauthorized', 413: 'PayloadTooLarge', 429: 'TooManyRequests' };
const problems = [];
for (const name of Object.values(SHARED)) {
  if (!document.components?.responses?.[name]?.content?.['application/json']) problems.push(`components.responses.${name} is missing`);
}
if (JSON.stringify(document.security) !== JSON.stringify([{}, { ApiKey: [] }])) {
  problems.push('the API key must be optional at the root: security: [{}, { ApiKey: [] }]');
}

const counts = { 400: 0, 401: 0, 413: 0, 429: 0 };
let operations = 0;
for (const [route, item] of Object.entries(document.paths)) {
  for (const [method, operation] of Object.entries(item)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
    operations += 1;
    const id = operation.operationId;
    const anonymousOnly = Array.isArray(operation.security) && operation.security.length === 0;
    const required = ['429'];
    if (!anonymousOnly) required.push('401');
    if (route.includes('{tenant}')) required.push('400');
    if (operation.requestBody) required.push('413');
    for (const status of required) {
      const ref = operation.responses?.[status]?.$ref;
      if (ref === `#/components/responses/${SHARED[status]}`) counts[status] += 1;
      else problems.push(`${id} must declare ${status} as #/components/responses/${SHARED[status]} (found ${ref ?? 'nothing'})`);
    }
    for (const [status, response] of Object.entries(operation.responses ?? {})) {
      const ref = response?.$ref;
      if (ref && !document.components?.responses?.[ref.replace('#/components/responses/', '')]) problems.push(`${id} ${status} refers to a missing response ${ref}`);
    }
  }
}

const profile = packageJson.ousif?.transportProfiles?.mqtt;
if (!profile || asyncapi.info?.version !== profile) {
  problems.push(`asyncapi.yaml info.version (${asyncapi.info?.version}) must equal package.json ousif.transportProfiles.mqtt (${profile})`);
}

if (problems.length) {
  console.error(problems.map((item) => `FAIL ${item}`).join('\n'));
  process.exit(1);
}
console.log(`PASS shared responses on ${operations} operations: 429 on ${counts[429]}, 401 on ${counts[401]}, 400 on ${counts[400]}, 413 on ${counts[413]}; API key optional at the root; MQTT transport profile ${profile}.`);
