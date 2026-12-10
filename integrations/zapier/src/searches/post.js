'use strict';

const { apiUrl } = require('../urls');
const { profileField } = require('../fields');
const sample = require('../sample_post');

module.exports = {
  key: 'post',
  noun: 'Post',
  display: {
    label: 'Find Post',
    description: 'Finds a post in a social set by text in its caption.',
  },
  operation: {
    inputFields: [
      profileField,
      { key: 'caption', label: 'Caption', required: true, helpText: 'Text the caption contains. Case does not matter.' },
    ],
    perform: async (z, bundle) => {
      const response = await z.request({
        url: `${apiUrl()}/api/v1/slideshows`,
        params: { profileId: bundle.inputData.profileId, search: bundle.inputData.caption, pageSize: 10 },
      });
      return response.data.items;
    },
    sample,
  },
};
