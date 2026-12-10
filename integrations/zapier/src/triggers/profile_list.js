'use strict';

const { apiUrl } = require('../urls');

module.exports = {
  key: 'profileList',
  noun: 'Social Set',
  display: {
    label: 'List Social Sets',
    description: 'Lists your social sets for dropdowns.',
    hidden: true,
  },
  operation: {
    perform: async (z) => (await z.request({ url: `${apiUrl()}/api/v1/profiles` })).data.items,
    sample: { id: '7c0e7a8e-2f4b-4f7a-9a51-3f0c8b1d2e4f', name: 'My Brand' },
  },
};
