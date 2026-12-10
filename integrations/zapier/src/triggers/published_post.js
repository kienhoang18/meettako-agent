'use strict';

const { apiUrl } = require('../urls');
const { profileField } = require('../fields');
const sample = require('../sample_post');

module.exports = {
  key: 'publishedPost',
  noun: 'Post',
  display: {
    label: 'New Published Post',
    description: 'Triggers when a post is published from a social set.',
  },
  operation: {
    inputFields: [profileField],
    perform: async (z, bundle) => {
      const response = await z.request({
        url: `${apiUrl()}/api/v1/slideshows`,
        params: { profileId: bundle.inputData.profileId, status: 'posted', sort: 'posted_desc', pageSize: 100 },
      });
      return response.data.items;
    },
    sample,
  },
};
