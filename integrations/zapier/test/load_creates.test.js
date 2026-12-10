'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadCreates } = require('../src/load_creates');

describe('loadCreates', () => {
  let dir;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zapier-creates-'));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('returns no creates for a missing or empty folder', () => {
    expect(loadCreates(path.join(dir, 'missing'), require)).toEqual({});
    expect(loadCreates(dir, require)).toEqual({});
  });

  it('keys each create module by its key and skips other files', () => {
    fs.writeFileSync(path.join(dir, 'post.js'), "module.exports = { key: 'post', noun: 'Post' };");
    fs.writeFileSync(path.join(dir, 'notes.md'), '# not a create');

    expect(loadCreates(dir, (file) => require(path.join(dir, file)))).toEqual({ post: { key: 'post', noun: 'Post' } });
  });
});
