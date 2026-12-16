"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  capCellText,
  MAX_CELL_CHARACTERS,
  CELL_TRUNCATED_NOTE,
} = require("../utils/xlsCellText.cjs");

test("leaves text within Excel's cell limit unchanged", () => {
  const text = "a".repeat(MAX_CELL_CHARACTERS);

  assert.equal(capCellText(text), text);
  assert.equal(capCellText(""), "");
});

test("caps longer text at the limit and says where the rest is", () => {
  const capped = capCellText("a".repeat(MAX_CELL_CHARACTERS + 5000));

  assert.equal(capped.length, MAX_CELL_CHARACTERS);
  assert.ok(capped.endsWith(CELL_TRUNCATED_NOTE));
});
