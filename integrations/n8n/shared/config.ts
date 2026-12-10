export const MEETTAKO_WEB_URL = 'https://meettako.com';
export const MEETTAKO_API_URL = 'https://api.meettako.com';

export const OAUTH_AUTHORIZE_URL = `${MEETTAKO_WEB_URL}/api/auth/oauth2/authorize`;
export const OAUTH_TOKEN_URL = `${MEETTAKO_WEB_URL}/api/auth/oauth2/token`;
export const OAUTH_SCOPE = 'offline_access meettako:read meettako:write';

export const API_BASE_URL = `${MEETTAKO_API_URL}/api/v1`;
export const OAUTH_RESOURCE = API_BASE_URL;

export const CREDENTIAL_NAME = 'meettakoOAuth2Api';
