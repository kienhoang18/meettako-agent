'use strict';

const { apiUrl } = require('../urls');
const { profileField } = require('../fields');
const sample = require('../sample_post');

module.exports = {
  key: 'scheduledPost',
  noun: 'Post',
  display: {
    label: 'New Scheduled Post',
    description: 'Triggers when a post is scheduled in a social set.',
  },
  operation: {
    inputFields: [profileField],
    perform: async (z, bundle) => {
      const response = await z.request({
        url: `${apiUrl()}/api/v1/slideshows`,
        params: { profileId: bundle.inputData.profileId, status: 'scheduled', sort: 'created_desc', pageSize: 100 },
      });
      return response.data.items;
    },
    sample,
  },
};
