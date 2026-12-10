'use strict';

const nock = require('nock');

nock.disableNetConnect();

const useFakeHosts = () => {
  beforeEach(() => {
    process.env.WEB_URL = 'https://web.example.test';
    process.env.API_URL = 'https://api.example.test';
    process.env.INTEGRATION_RESOURCE_URL = 'https://api.example.test/api/v1';
    process.env.CLIENT_ID = 'zapier client';
    process.env.CLIENT_SECRET = 's3cret:+/';
  });
  afterEach(() => {
    const pending = nock.pendingMocks();
    nock.cleanAll();
    expect(pending).toEqual([]);
  });
  afterAll(() => nock.restore());
};

const errorDetail = (error) => JSON.parse(error.message);

module.exports = { useFakeHosts, errorDetail };
