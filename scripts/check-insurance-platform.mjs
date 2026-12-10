import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import YAML from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const connector = path.resolve(process.env.OUSIF_CONNECTOR_ROOT || path.join(root, '..', 'ousif-connector-core'));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const document = YAML.parse(read('openapi.yaml'), { uniqueKeys: true });
const schema = JSON.parse(read('schemas/insurance-platform.schema.json'));
const packageJson = JSON.parse(read('package.json'));
if (document.openapi !== '3.1.0') throw new Error('OpenAPI 3.1 is required');
if (document.info.version !== '0.9.0-draft.0' || packageJson.version !== document.info.version) throw new Error('OpenAPI and package versions must both be 0.9.0-draft.0');

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
ajv.addSchema(schema);
for (const [name, definition] of Object.entries(schema.$defs)) {
  if (!definition || typeof definition !== 'object') throw new Error(`Invalid schema definition: ${name}`);
  if (name.endsWith('Input') && !ajv.getSchema(`${schema.$id}#/$defs/${name}`)) throw new Error(`Request schema did not compile: ${name}`);
}
const validOrganization = { organization_id: 'org-demo', legal_name: 'Synthetic Demo Organization', display_name: 'Demo', role: 'OEM', operator_id: 'operator.demo' };
const organization = ajv.getSchema(`${schema.$id}#/$defs/OrganizationInput`);
if (!organization(validOrganization)) throw new Error(`Valid organization example rejected: ${JSON.stringify(organization.errors)}`);
const invalidOrganization = { ...validOrganization, role: 'UNVERIFIED_INSURER' };
if (organization(invalidOrganization)) throw new Error('Unknown organization role was accepted');
const importInput = ajv.getSchema(`${schema.$id}#/$defs/ImportInput`);
if (importInput({ resource: 'assets', records: [], operator_id: 'operator.demo' })) throw new Error('Empty import was accepted');
if (importInput({ resource: 'assets', records: Array.from({ length: 501 }, () => ({})), operator_id: 'operator.demo' })) throw new Error('501-row import was accepted');
const observation = ajv.getSchema(`${schema.$id}#/$defs/ObservationInput`);
const validObservation = { asset_id: 'asset-demo', operator_id: 'operator.demo', control_mode: 'REMOTE', health_state: 'NORMAL', evidence_ref: 'evidence/demo.json' };
if (!observation(validObservation)) throw new Error('Valid observation was rejected');
if (observation({ ...validObservation, battery_percent: 101 })) throw new Error('Invalid battery percentage was accepted');

// ousif-connector-core keeps the core under packages/core; the older single-package layout is still accepted.
const serverFile = [path.join(connector, 'packages', 'core', 'src', 'server.js'), path.join(connector, 'src', 'server.js')].find((file) => fs.existsSync(file));
if (!serverFile) throw new Error(`Connector source is required for route comparison: ${connector}`);
const server = fs.readFileSync(serverFile, 'utf8');
const expected = new Map([['GET /healthz', '/healthz']]);
for (const match of server.matchAll(/\['(GET|POST|DELETE)',\s*'([^']+)'/g)) {
  if (!match[2].startsWith('/connector/')) continue;
  const route = match[2].replace(/:([A-Za-z]+)/g, '{$1}');
  expected.set(`${match[1]} ${route}`, route);
}
const actual = new Set();
const operationIds = new Set();
for (const [route, item] of Object.entries(document.paths)) {
  for (const [method, operation] of Object.entries(item)) {
    if (!['get', 'post', 'delete'].includes(method)) continue;
    const key = `${method.toUpperCase()} ${route}`;
    actual.add(key);
    if (!operation.operationId || operationIds.has(operation.operationId)) throw new Error(`Missing or duplicate operationId: ${operation.operationId}`);
    operationIds.add(operation.operationId);
    if (!operation.responses?.['200'] && !operation.responses?.['201'] && !operation.responses?.['204']) throw new Error(`Missing success response: ${key}`);
    const ref = operation.requestBody?.content?.['application/json']?.schema?.$ref;
    if (ref?.startsWith('schemas/insurance-platform.schema.json#/$defs/')) {
      const definition = ref.split('/').at(-1);
      if (!schema.$defs[definition]) throw new Error(`Missing request schema ${definition} for ${key}`);
    }
  }
}
const missing = [...expected.keys()].filter((key) => !actual.has(key));
const extra = [...actual].filter((key) => !expected.has(key));
if (missing.length || extra.length) throw new Error(`Route mismatch. Missing=${JSON.stringify(missing)} Extra=${JSON.stringify(extra)}`);
if (!server.includes("version: '0.9.0-draft.0'")) throw new Error('Connector health version is not 0.9.0-draft.0');
const insuranceOperations = [...actual].filter((key) => key.includes('/insurance/platform/')).length;
if (insuranceOperations !== 37) throw new Error(`Expected 37 insurance-platform operations, found ${insuranceOperations}`);
console.log(`PASS OpenAPI: ${Object.keys(document.paths).length} paths, ${actual.size} operations, ${insuranceOperations} insurance-platform operations; route parity and request schemas verified.`);
