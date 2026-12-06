// Forgiving typed-check answers (lib/walk/answer.ts).
// Run: npm test (node --test with type stripping, from web/).

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { typedAnswerMatches as m } from "./answer.ts";

describe("typedAnswerMatches", () => {
  it("keeps the old rule: trim, ignore case, ignore spaces", () => {
    assert.ok(m("  Token ", "token"));
    assert.ok(m("id + id", "id+id"));
    assert.ok(m("ABC", "abc"));
    assert.ok(!m("abd", "abc"));
    assert.ok(!m("   ", "abc"));
  });

  it("ignores thousands commas", () => {
    assert.ok(m("30,000,000", "30000000"));
    assert.ok(m("30000000", "30,000,000"));
    assert.ok(m("30 000 000", "30000000"));
    assert.ok(!m("3,000,000", "30000000"));
  });

  it("accepts a number that rounds to the expected one at its decimals", () => {
    assert.ok(m("0.4960", "0.496"));
    assert.ok(m("0.4958", "0.496"));
    assert.ok(m(".496", "0.496"));
    assert.ok(!m("0.4949", "0.496"));
    assert.ok(!m("0.5", "0.496"));
    assert.ok(m("30.0", "30"));
    assert.ok(m("-0.25", "−0.25"));
    assert.ok(m("0.3", "0.30"));
  });

  it("accepts a simple fraction equal to the value at that precision", () => {
    assert.ok(m("4/9", "0.444"));
    assert.ok(m("4 / 9", "0.444"));
    assert.ok(m("1/2", "0.5"));
    assert.ok(!m("4/9", "0.45"));
    assert.ok(!m("1/0", "0"));
  });

  it("a fraction answer matches itself but not a decimal guess", () => {
    assert.ok(m("4/9", "4/9"));
    assert.ok(!m("0.444", "4/9"));
  });

  it("does not treat non-numbers as numbers", () => {
    assert.ok(!m("1,2,3", "123"));
    assert.ok(m("1, 2, 3", "1,2,3"));
    assert.ok(!m("e", "2.718"));
  });
});

it("a whole-number answer must be exact", () => {
  assert.equal(m("9", "9"), true);
  assert.equal(m("9.0", "9"), true);
  assert.equal(m("9.42", "9"), false);
  assert.equal(m("30,000,000", "30000000"), true);
});
