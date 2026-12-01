import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRegistry } from './registry.js';

// registry/registry.json points its "$schema" at ./registry.schema.json, which
// editors use for completion/validation. These tests keep the schema present,
// in step with validateRegistry, and satisfied by the real registry — without
// pulling in a JSON Schema library, via a tiny validator for the subset of
// keywords the schema uses (type/required/properties/additionalProperties/
// items/$ref into #/$defs).

const REGISTRY_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../registry');
const SCHEMA_PATH = join(REGISTRY_DIR, 'registry.schema.json');
const REGISTRY_PATH = join(REGISTRY_DIR, 'registry.json');

type Schema = {
  $ref?: string;
  $defs?: Record<string, Schema>;
  type?: 'object' | 'array' | 'string' | 'boolean';
  required?: string[];
  properties?: Record<string, Schema>;
  additionalProperties?: boolean | Schema;
  items?: Schema;
};

const SUPPORTED_KEYWORDS = new Set([
  '$schema',
  '$id',
  '$ref',
  '$defs',
  'title',
  'description',
  'type',
  'required',
  'properties',
  'additionalProperties',
  'items',
]);

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf-8')) as T;
}

function typeOf(value: unknown): string {
  if (Array.isArray(value)) return 'array';
  if (value === null) return 'null';
  return typeof value;
}

function validate(root: Schema, schema: Schema, value: unknown, path: string, errors: string[]): void {
  if (schema.$ref) {
    const name = schema.$ref.replace(/^#\/\$defs\//, '');
    const target = root.$defs?.[name];
    if (!target) throw new Error(`unresolvable $ref ${schema.$ref}`);
    validate(root, target, value, path, errors);
    return;
  }
  if (schema.type && typeOf(value) !== schema.type) {
    errors.push(`${path} must be ${schema.type}`);
    return;
  }
  if (schema.type === 'array' && schema.items) {
    (value as unknown[]).forEach((item, index) => validate(root, schema.items!, item, `${path}[${index}]`, errors));
  }
  if (schema.type === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of schema.required ?? []) {
      if (!(key in record)) errors.push(`${path}.${key} is required`);
    }
    for (const [key, child] of Object.entries(record)) {
      const propertySchema = schema.properties?.[key];
      if (propertySchema) validate(root, propertySchema, child, `${path}.${key}`, errors);
      else if (schema.additionalProperties === false) errors.push(`${path}.${key} is not allowed`);
      else if (typeof schema.additionalProperties === 'object') {
        validate(root, schema.additionalProperties, child, `${path}.${key}`, errors);
      }
    }
  }
}

function collectKeywords(schema: unknown, out: Set<string>, isPropertyMap = false): void {
  if (typeof schema !== 'object' || schema === null) return;
  for (const [key, child] of Object.entries(schema)) {
    if (!isPropertyMap) out.add(key);
    if (key === 'required') continue;
    collectKeywords(child, out, !isPropertyMap && (key === 'properties' || key === '$defs'));
  }
}

function check(value: unknown): string[] {
  const schema = readJson<Schema>(SCHEMA_PATH);
  const errors: string[] = [];
  validate(schema, schema, value, '$', errors);
  return errors;
}

describe('registry/registry.schema.json', () => {
  it('exists where registry.json $schema points', () => {
    const registry = readJson<{ $schema?: string }>(REGISTRY_PATH);
    expect(registry.$schema).toBe('./registry.schema.json');
    expect(existsSync(SCHEMA_PATH)).toBe(true);
  });

  it('only uses keywords the lightweight validator understands', () => {
    const keywords = new Set<string>();
    collectKeywords(readJson(SCHEMA_PATH), keywords);
    expect([...keywords].filter((keyword) => !SUPPORTED_KEYWORDS.has(keyword))).toEqual([]);
  });

  it('accepts the real registry.json, which validateRegistry also accepts', () => {
    const registry = readJson<unknown>(REGISTRY_PATH);
    expect(check(registry)).toEqual([]);
    expect(() => validateRegistry(registry)).not.toThrow();
  });

  it('rejects what validateRegistry rejects', () => {
    const invalid = [
      {},
      { name: 'x', shared: [], components: [{ name: 'a', description: '', files: 'a.ts' }] },
      { name: 'x', shared: [{ name: 'u', description: '' }], components: [] },
      { name: 'x', shared: [], components: [], groups: [{ id: 'g', components: [] }] },
      { name: 'x', shared: [], components: [], blocks: [{ name: 'b', description: '', files: [], tags: 'x' }] },
      {
        name: 'x',
        shared: [],
        components: [{ name: 'a', description: '', files: [], peerDependencies: { pkg: 1 } }],
      },
    ];
    for (const value of invalid) {
      expect(check(value), JSON.stringify(value)).not.toEqual([]);
      expect(() => validateRegistry(value), JSON.stringify(value)).toThrow();
    }
  });
});
