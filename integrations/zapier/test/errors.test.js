'use strict';

const nock = require('nock');
const zapier = require('zapier-platform-core');
const { useFakeHosts, errorDetail } = require('./helpers');
const App = require('../index');

const appTester = zapier.createAppTester(App);
const pollScheduled = () =>
  appTester(App.triggers.scheduledPost.operation.perform, {
    authData: { access_token: 'at-1' },
    inputData: { profileId: '7c0e7a8e-2f4b-4f7a-9a51-3f0c8b1d2e4f' },
  }).catch((error) => error);
const reply = (status, body, headers) =>
  nock('https://api.example.test').get('/api/v1/slideshows').query(true).reply(status, body, headers);

describe('errors', () => {
  useFakeHosts();

  it('401 asks Zapier to refresh the token', async () => {
    reply(401, { error: { code: 'UNAUTHORIZED', message: 'Sign in again.' } });

    expect((await pollScheduled()).name).toBe('RefreshAuthError');
  });

  it('402 explains that the account needs an active plan', async () => {
    reply(402, { error: { code: 'SUBSCRIPTION_REQUIRED', message: 'Your free trial has ended. Subscribe in Billing to keep going.' } });

    const error = await pollScheduled();

    expect(error.name).toBe('AppError');
    expect(errorDetail(error)).toEqual({
      message:
        'Your Meettako account needs an active plan to do this (SUBSCRIPTION_REQUIRED). Your free trial has ended. Subscribe in Billing to keep going.',
      code: 'SUBSCRIPTION_REQUIRED',
      status: 402,
    });
  });

  it('429 throttles for the Retry-After seconds', async () => {
    reply(429, { error: { code: 'RATE_LIMITED', message: 'Slow down.' } }, { 'Retry-After': '30' });

    const error = await pollScheduled();

    expect(error.name).toBe('ThrottledError');
    expect(errorDetail(error).delay).toBe(30);
  });

  it('429 without Retry-After throttles for 60 seconds', async () => {
    reply(429, { error: { code: 'RATE_LIMITED', message: 'Slow down.' } });

    expect(errorDetail(await pollScheduled()).delay).toBe(60);
  });

  it('other errors carry the server message', async () => {
    reply(404, { error: { code: 'NOT_FOUND', message: 'Social set not found.' } });

    const error = await pollScheduled();

    expect(error.name).toBe('AppError');
    expect(errorDetail(error)).toEqual({ message: 'Social set not found.', code: 'NOT_FOUND', status: 404 });
  });
});
