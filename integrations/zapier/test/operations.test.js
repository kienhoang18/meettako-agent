'use strict';

const nock = require('nock');
const zapier = require('zapier-platform-core');
const { useFakeHosts } = require('./helpers');
const App = require('../index');
const profiles = require('./fixtures/profiles.json');
const scheduledPosts = require('./fixtures/scheduled_posts.json');
const publishedPosts = require('./fixtures/published_posts.json');
const searchPosts = require('./fixtures/search_posts.json');

const appTester = zapier.createAppTester(App);
const profileId = '7c0e7a8e-2f4b-4f7a-9a51-3f0c8b1d2e4f';
const api = () => nock('https://api.example.test', { reqheaders: { authorization: 'Bearer at-1' } });
const bundle = (inputData) => ({ authData: { access_token: 'at-1' }, inputData });

describe('operations', () => {
  useFakeHosts();

  it('lists social sets for the dropdown', async () => {
    api().get('/api/v1/profiles').reply(200, profiles);

    const result = await appTester(App.triggers.profileList.operation.perform, bundle({}));

    expect(result.map(({ id, name }) => ({ id, name }))).toEqual([
      { id: profileId, name: 'My Brand' },
      { id: 'e4a1c3d2-8b6f-4e0a-b7c9-2d5f1a3e6b80', name: 'Side Project' },
    ]);
  });

  it('uses the social set dropdown in both triggers and the search', () => {
    for (const operation of [App.triggers.scheduledPost, App.triggers.publishedPost, App.searches.post]) {
      expect(operation.operation.inputFields[0]).toMatchObject({
        key: 'profileId',
        required: true,
        dynamic: 'profileList.id.name',
      });
    }
  });

  it('New Scheduled Post polls scheduled posts, newest created first', async () => {
    api()
      .get('/api/v1/slideshows')
      .query({ profileId, status: 'scheduled', sort: 'created_desc', pageSize: '100' })
      .reply(200, scheduledPosts);

    const result = await appTester(App.triggers.scheduledPost.operation.perform, bundle({ profileId }));

    expect(result.map((post) => post.id)).toEqual([
      '9f1d2c3b-4a5e-4f60-8b7a-1c2d3e4f5a6b',
      '2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
    ]);
  });

  it('New Published Post polls posted posts, newest posted first', async () => {
    api()
      .get('/api/v1/slideshows')
      .query({ profileId, status: 'posted', sort: 'posted_desc', pageSize: '100' })
      .reply(200, publishedPosts);

    const result = await appTester(App.triggers.publishedPost.operation.perform, bundle({ profileId }));

    expect(result.map((post) => post.id)).toEqual(['4d5e6f7a-8b9c-4d0e-9f1a-2b3c4d5e6f7a']);
  });

  it('Find Post searches captions within one social set', async () => {
    api()
      .get('/api/v1/slideshows')
      .query({ profileId, search: 'better mornings', pageSize: '10' })
      .reply(200, searchPosts);

    const result = await appTester(App.searches.post.operation.perform, bundle({ profileId, caption: 'better mornings' }));

    expect(result.map((post) => post.caption)).toEqual(['Five tips for better mornings']);
  });
});
