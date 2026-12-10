'use strict';

const path = require('node:path');
const { version: platformVersion } = require('zapier-platform-core');
const { version } = require('./package.json');
const authentication = require('./src/authentication');
const { addBearerToken, handleErrors } = require('./src/middleware');
const profileList = require('./src/triggers/profile_list');
const scheduledPost = require('./src/triggers/scheduled_post');
const publishedPost = require('./src/triggers/published_post');
const post = require('./src/searches/post');
const { loadCreates } = require('./src/load_creates');

module.exports = {
  version,
  platformVersion,
  authentication,
  beforeRequest: [addBearerToken],
  afterResponse: [handleErrors],
  triggers: {
    [profileList.key]: profileList,
    [scheduledPost.key]: scheduledPost,
    [publishedPost.key]: publishedPost,
  },
  searches: {
    [post.key]: post,
  },
  // The build bundles every file this `./src/` template matches. A `./src/creates/`
  // template would fail the build while that folder is missing.
  creates: loadCreates(path.join(__dirname, 'src', 'creates'), (file) => require(`./src/${path.join('creates', file)}`)),
};
