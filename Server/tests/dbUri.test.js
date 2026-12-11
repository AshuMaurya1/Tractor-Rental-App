import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeMongoUri } from '../config/db.js';

test('normalizeMongoUri percent-encodes unencoded @ in username and password', () => {
  const raw = 'mongodb+srv://user@admin:pass@word@cluster0.example.mongodb.net/tractor_rental?retryWrites=true&w=majority';
  const normalized = normalizeMongoUri(raw);
  assert.equal(
    normalized,
    'mongodb+srv://user%40admin:pass%40word@cluster0.example.mongodb.net/tractor_rental?retryWrites=true&w=majority'
  );
});

test('normalizeMongoUri leaves valid percent-encoded URIs intact', () => {
  const valid = 'mongodb+srv://user%40admin:secret%21@cluster0.example.mongodb.net/tractor_rental';
  assert.equal(normalizeMongoUri(valid), valid);
});
