"use strict";

// Excel rejects cells over 32,767 characters. If an idea has lots of long comments,
// the For/Against cells in the Posts report could exceed the limit - this caps them.
// The Points sheet will still keep every comment as its own row, so they aren't lost.
const MAX_CELL_CHARACTERS = 32767;
const CELL_TRUNCATED_NOTE = "\n[Truncated - see the Points sheet for all comments]";

const capCellText = (text) =>
  text.length > MAX_CELL_CHARACTERS
    ? text.slice(0, MAX_CELL_CHARACTERS - CELL_TRUNCATED_NOTE.length) +
      CELL_TRUNCATED_NOTE
    : text;

module.exports = { capCellText, MAX_CELL_CHARACTERS, CELL_TRUNCATED_NOTE };
