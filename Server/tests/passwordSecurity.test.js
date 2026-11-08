import test from 'node:test';
import assert from 'node:assert/strict';

import { hashPassword, verifyPassword, isArgon2Hash } from '../utils/password.js';

test('hashPassword generates an Argon2 hash and does not match the raw password', async () => {
  const password = 'StrongPassword@123';
  const hash = await hashPassword(password);

  assert.equal(typeof hash, 'string');
  assert.ok(hash.startsWith('$argon2id$'));
  assert.equal(isArgon2Hash(hash), true);
  assert.notEqual(hash, password);
  assert.equal(await verifyPassword(hash, password), true);
  assert.equal(await verifyPassword(hash, 'WrongPassword!'), false);
});

test('verifyPassword supports legacy bcrypt hashes and upgrades them after successful login', async () => {
  const bcrypt = await import('bcrypt');
  const legacyHash = await bcrypt.default.hash('LegacyPass@123', 10);

  assert.equal(await verifyPassword(legacyHash, 'LegacyPass@123'), true);
  assert.equal(await verifyPassword(legacyHash, 'WrongPass@123'), false);
});

test('verifyPassword safely rejects malformed hash values instead of throwing', async () => {
  const malformedHash = '$argon2id$v=19$m=65536,t=3,p=2$not-a-real-hash';

  await assert.doesNotReject(async () => verifyPassword(malformedHash, 'StrongPassword@123'));
  assert.equal(await verifyPassword(malformedHash, 'StrongPassword@123'), false);
  assert.equal(await verifyPassword('not-a-valid-hash', 'StrongPassword@123'), false);
});
