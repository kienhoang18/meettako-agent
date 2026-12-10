'use strict';

const fs = require('node:fs');

const loadCreates = (dir, load) => {
  if (!fs.existsSync(dir)) {
    return {};
  }
  return Object.fromEntries(
    fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.js'))
      .map(load)
      .map((create) => [create.key, create]),
  );
};

module.exports = { loadCreates };
