#!/usr/bin/env node
/**
 * Validates one JSON data file against one JSON Schema (Draft 2020-12).
 * Usage: node scripts/validate-file.js <schema.json> <data.json>
 * Exits non-zero on any failure. Used by CI for unit_cost_table.json,
 * financing_templates.json and precedents.json, which validate-all.js
 * does not cover. Uses the ajv already in devDependencies; the ajv CLI
 * is a separate package (ajv-cli) and is not installed.
 */

import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { readFileSync } from 'fs';

const [schemaPath, dataPath] = process.argv.slice(2);
if (!schemaPath || !dataPath) {
  console.error('Usage: node scripts/validate-file.js <schema.json> <data.json>');
  process.exit(2);
}

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
const data = JSON.parse(readFileSync(dataPath, 'utf8'));
const validate = ajv.compile(schema);

if (validate(data)) {
  console.log(`${dataPath}: PASS`);
} else {
  console.error(`${dataPath}: FAIL`);
  for (const err of validate.errors) {
    const loc = err.instancePath || '(root)';
    console.error(`  [schema] ${loc}: ${err.message}`);
    if (err.params && Object.keys(err.params).length) {
      console.error(`          ${JSON.stringify(err.params)}`);
    }
  }
  process.exit(1);
}
