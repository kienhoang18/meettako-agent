import { describe, expect, it } from 'vitest';
import { MeettakoOAuth2Api } from '../credentials/MeettakoOAuth2Api.credentials';
import * as config from '../shared/config';

describe('shared/config', () => {
	it('derives every address from the web and API base URLs', () => {
		expect(config.OAUTH_AUTHORIZE_URL).toBe(`${config.MEETTAKO_WEB_URL}/api/auth/oauth2/authorize`);
		expect(config.OAUTH_TOKEN_URL).toBe(`${config.MEETTAKO_WEB_URL}/api/auth/oauth2/token`);
		expect(config.API_BASE_URL).toBe(`${config.MEETTAKO_API_URL}/api/v1`);
		expect(config.OAUTH_RESOURCE).toBe(config.API_BASE_URL);
	});

	it('the credential uses the config values', () => {
		const credential = new MeettakoOAuth2Api();
		const defaults = Object.fromEntries(credential.properties.map((p) => [p.name, p.default]));

		expect(credential.extends).toEqual(['oAuth2Api']);
		expect(defaults).toMatchObject({
			grantType: 'pkce',
			authUrl: config.OAUTH_AUTHORIZE_URL,
			accessTokenUrl: config.OAUTH_TOKEN_URL,
			scope: 'offline_access meettako:read meettako:write',
			resourceUrl: config.OAUTH_RESOURCE,
		});
		expect(credential.properties.find((p) => p.name === 'authentication')).toMatchObject({
			type: 'hidden',
			default: 'header',
		});
		expect(credential.test.request).toEqual({ baseURL: config.API_BASE_URL, url: '/me' });
	});
});
