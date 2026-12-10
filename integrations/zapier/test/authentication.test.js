'use strict';

const nock = require('nock');
const zapier = require('zapier-platform-core');
const { useFakeHosts, errorDetail } = require('./helpers');
const App = require('../index');
const me = require('./fixtures/me.json');

const appTester = zapier.createAppTester(App);
const { oauth2Config } = App.authentication;
// Basic base64(encodeURIComponent("zapier client") + ":" + encodeURIComponent("s3cret:+/"))
const basic = `Basic ${Buffer.from('zapier%20client:s3cret%3A%2B%2F').toString('base64')}`;

describe('authentication', () => {
  useFakeHosts();

  it('builds the authorize URL with the resource and scope', async () => {
    const url = new URL(
      await appTester(oauth2Config.authorizeUrl, {
        inputData: { redirect_uri: 'https://zapier.example.test/callback', state: 'st4te' },
      }),
    );
    expect(url.origin + url.pathname).toBe('https://web.example.test/api/auth/oauth2/authorize');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      response_type: 'code',
      client_id: 'zapier client',
      redirect_uri: 'https://zapier.example.test/callback',
      scope: 'offline_access meettako:read meettako:write',
      state: 'st4te',
      resource: 'https://api.example.test/api/v1',
    });
  });

  it('exchanges the code with client_secret_basic, PKCE verifier and resource', async () => {
    let body;
    nock('https://web.example.test', { reqheaders: { authorization: basic } })
      .matchHeader('content-type', 'application/x-www-form-urlencoded')
      .post('/api/auth/oauth2/token', (sent) => {
        body = sent;
        return true;
      })
      .reply(200, { access_token: 'at-1', refresh_token: 'rt-1', token_type: 'Bearer', expires_in: 300 });

    const result = await appTester(oauth2Config.getAccessToken, {
      inputData: {
        code: 'c0de',
        redirect_uri: 'https://zapier.example.test/callback',
        code_verifier: 'verifier-123',
        state: 'st4te',
      },
    });

    expect(result).toMatchObject({ access_token: 'at-1', refresh_token: 'rt-1' });
    expect(body).toEqual({
      grant_type: 'authorization_code',
      code: 'c0de',
      redirect_uri: 'https://zapier.example.test/callback',
      code_verifier: 'verifier-123',
      resource: 'https://api.example.test/api/v1',
    });
    expect(body).not.toHaveProperty('client_id');
    expect(body).not.toHaveProperty('client_secret');
  });

  it('refreshes with client_secret_basic and the refresh token only', async () => {
    let body;
    nock('https://web.example.test', { reqheaders: { authorization: basic } })
      .post('/api/auth/oauth2/token', (sent) => {
        body = sent;
        return true;
      })
      .reply(200, { access_token: 'at-2', refresh_token: 'rt-2', token_type: 'Bearer', expires_in: 300 });

    const result = await appTester(oauth2Config.refreshAccessToken, {
      authData: { access_token: 'at-1', refresh_token: 'rt-1' },
    });

    expect(result).toMatchObject({ access_token: 'at-2', refresh_token: 'rt-2' });
    expect(body).toEqual({ grant_type: 'refresh_token', refresh_token: 'rt-1' });
  });

  it('fails a refresh the server refuses with the raw response', async () => {
    nock('https://web.example.test')
      .post('/api/auth/oauth2/token')
      .reply(400, { error: 'invalid_grant', error_description: 'Refresh token expired.' });

    const error = await appTester(oauth2Config.refreshAccessToken, {
      authData: { access_token: 'at-1', refresh_token: 'rt-1' },
    }).catch((e) => e);

    expect(error.name).toBe('ResponseError');
    expect(errorDetail(error).status).toBe(400);
  });

  it('tests the connection with GET /api/v1/me and labels it with the email', async () => {
    nock('https://api.example.test', { reqheaders: { authorization: 'Bearer at-1' } })
      .get('/api/v1/me')
      .reply(200, me);

    const result = await appTester(App.authentication.test, { authData: { access_token: 'at-1' } });

    expect(result.user.email).toBe('ada@example.test');
    expect(App.authentication.connectionLabel).toBe('{{user.email}}');
  });

  it('uses the production hosts when no override is set', async () => {
    delete process.env.WEB_URL;
    delete process.env.API_URL;
    delete process.env.INTEGRATION_RESOURCE_URL;
    nock('https://api.meettako.com').get('/api/v1/me').reply(200, me);
    nock('https://meettako.com').post('/api/auth/oauth2/token').reply(200, { access_token: 'at-1' });

    const url = new URL(
      await appTester(oauth2Config.authorizeUrl, {
        inputData: { redirect_uri: 'https://zapier.example.test/callback', state: 's' },
      }),
    );
    await appTester(App.authentication.test, { authData: { access_token: 'at-1' } });
    await appTester(oauth2Config.getAccessToken, { inputData: { code: 'c', redirect_uri: 'r', code_verifier: 'v' } });

    expect(url.origin + url.pathname).toBe('https://meettako.com/api/auth/oauth2/authorize');
    expect(url.searchParams.get('resource')).toBe('https://api.meettako.com/api/v1');
  });

  it('turns on PKCE and auto refresh', () => {
    expect(oauth2Config).toMatchObject({ enablePkce: true, autoRefresh: true });
  });
});
