"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Module = require("node:module");

const modulePath = path.resolve(
  __dirname,
  "../services/engine/reports/add_points_to_sheet.cjs"
);

// Load the module with its database-backed dependencies stubbed out.
const loadModule = () => {
  const source = fs.readFileSync(modulePath, "utf8");
  const module = { exports: {} };
  const baseRequire = Module.createRequire(modulePath);
  const mockedRequire = (request) => {
    if (request === "./common_utils.cjs") {
      return { getMediaTranscripts() {}, getPointMediaUrls() {} };
    }
    if (request === "../../../utils/logger.cjs") {
      return { info() {}, error() {}, warn() {}, debug() {} };
    }
    return baseRequire(request);
  };
  vm.runInThisContext(Module.wrap(source), { filename: modulePath })(
    module.exports,
    mockedRequire,
    module,
    modulePath,
    path.dirname(modulePath)
  );
  return module.exports;
};

const group = { configuration: {} };
const post = { translatedPoints: null };

test("getPointTextWithEverything: returns the latest revision's text", () => {
  const { getPointTextWithEverything } = loadModule();
  const point = {
    id: 1,
    PointRevisions: [{ content: "first draft" }, { content: "  final text  " }],
  };

  assert.equal(getPointTextWithEverything(group, post, point), "final text");
});

test("getPointTextWithEverything: returns nothing for a point with no revisions", () => {
  const { getPointTextWithEverything } = loadModule();

  assert.equal(
    getPointTextWithEverything(group, post, { id: 1, PointRevisions: [] }),
    undefined
  );
});
