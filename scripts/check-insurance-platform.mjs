import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import YAML from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const document = YAML.parse(read('openapi.yaml'), { uniqueKeys: true });
const schema = JSON.parse(read('schemas/insurance-platform.schema.json'));
const packageJson = JSON.parse(read('package.json'));
if (document.openapi !== '3.1.0') throw new Error('OpenAPI 3.1 is required');
if (packageJson.version !== document.info.version) throw new Error(`OpenAPI info.version (${document.info.version}) must equal the package version (${packageJson.version})`);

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

// This repository checks the specification only. Implementations check themselves against a pinned specification tag.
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
// Fixed counts make every added or removed operation an explicit, reviewed change.
const pathCount = Object.keys(document.paths).length;
if (pathCount !== 65 || actual.size !== 89) throw new Error(`Expected 65 paths and 89 operations, found ${pathCount} and ${actual.size}`);
const insuranceOperations = [...actual].filter((key) => key.includes('/insurance/platform/')).length;
if (insuranceOperations !== 37) throw new Error(`Expected 37 insurance-platform operations, found ${insuranceOperations}`);
console.log(`PASS OpenAPI: ${Object.keys(document.paths).length} paths, ${actual.size} operations, ${insuranceOperations} insurance-platform operations; operationIds, success responses and request schemas verified.`);
