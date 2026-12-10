'use strict';

const { webUrl, apiUrl, resourceUrl } = require('./urls');

const clientAuthorization = () =>
  'Basic ' +
  Buffer.from(
    `${encodeURIComponent(process.env.CLIENT_ID)}:${encodeURIComponent(process.env.CLIENT_SECRET)}`,
  ).toString('base64');

const requestToken = async (z, body) => {
  const response = await z.request({
    method: 'POST',
    url: `${webUrl()}/api/auth/oauth2/token`,
    headers: {
      Authorization: clientAuthorization(),
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body,
    skipThrowForStatus: true,
  });
  response.throwForStatus();
  return response.data;
};

module.exports = {
  type: 'oauth2',
  oauth2Config: {
    authorizeUrl: (z, bundle) =>
      `${webUrl()}/api/auth/oauth2/authorize?` +
      new URLSearchParams({
        response_type: 'code',
        client_id: process.env.CLIENT_ID,
        redirect_uri: bundle.inputData.redirect_uri,
        scope: 'offline_access meettako:read meettako:write',
        state: bundle.inputData.state,
        resource: resourceUrl(),
      }),
    getAccessToken: (z, bundle) =>
      requestToken(z, {
        grant_type: 'authorization_code',
        code: bundle.inputData.code,
        redirect_uri: bundle.inputData.redirect_uri,
        code_verifier: bundle.inputData.code_verifier,
        resource: resourceUrl(),
      }),
    refreshAccessToken: (z, bundle) =>
      requestToken(z, {
        grant_type: 'refresh_token',
        refresh_token: bundle.authData.refresh_token,
      }),
    autoRefresh: true,
    enablePkce: true,
  },
  fields: [],
  test: async (z) => (await z.request({ url: `${apiUrl()}/api/v1/me` })).data,
  connectionLabel: '{{user.email}}',
};
