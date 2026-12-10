'use strict';

const profileField = {
  key: 'profileId',
  label: 'Social Set',
  required: true,
  dynamic: 'profileList.id.name',
};

module.exports = { profileField };
