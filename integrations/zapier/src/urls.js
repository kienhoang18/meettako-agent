'use strict';

const webUrl = () => process.env.WEB_URL || 'https://meettako.com';
const apiUrl = () => process.env.API_URL || 'https://api.meettako.com';
const resourceUrl = () => process.env.INTEGRATION_RESOURCE_URL || `${apiUrl()}/api/v1`;

module.exports = { webUrl, apiUrl, resourceUrl };
