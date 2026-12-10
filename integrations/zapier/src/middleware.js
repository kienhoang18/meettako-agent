'use strict';

const addBearerToken = (request, z, bundle) => {
  if (bundle.authData.access_token && !request.headers.Authorization) {
    request.headers.Authorization = `Bearer ${bundle.authData.access_token}`;
  }
  // Core would throw its own ThrottledError first, without a default delay.
  request.throwForThrottlingEarly = false;
  return request;
};

// Core throws RefreshAuthError on 401 before this runs, because autoRefresh is on.
const handleErrors = (response, z) => {
  if (response.status < 400 || response.skipThrowForStatus) {
    return response;
  }
  const { code, message } = response.data?.error ?? {};
  if (response.status === 402) {
    throw new z.errors.Error(
      `Your Meettako account needs an active plan to do this (${code}). ${message ?? ''}`.trim(),
      code,
      402,
    );
  }
  if (response.status === 429) {
    const delay = parseInt(response.headers.get('retry-after'), 10);
    throw new z.errors.ThrottledError(message ?? 'Meettako is rate limiting requests.', Number.isNaN(delay) ? 60 : delay);
  }
  throw new z.errors.Error(message ?? `Meettako returned status ${response.status}.`, code, response.status);
};

module.exports = { addBearerToken, handleErrors };
