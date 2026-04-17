(function () {
  const AUTH_TOKEN_KEY = 'lucy_tracker_auth_token_v1';
  let authToken = '';

  function parseJsonSafe(response) {
    return response.clone().json().catch(() => null);
  }

  function parseTextSafe(response) {
    return response.text().catch(() => '');
  }

  function restoreSessionFromStorage() {
    authToken = localStorage.getItem(AUTH_TOKEN_KEY) || '';
    return authToken;
  }

  function setSessionToken(token) {
    authToken = String(token || '').trim();

    if (authToken) {
      localStorage.setItem(AUTH_TOKEN_KEY, authToken);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }

  function clearSession() {
    setSessionToken('');
  }

  function withAuthHeaders(headers) {
    const nextHeaders = { ...(headers || {}) };

    if (authToken) {
      nextHeaders.Authorization = `Bearer ${authToken}`;
    }

    return nextHeaders;
  }

  async function request(url, options) {
    const response = await fetch(url, options);
    const data = await parseJsonSafe(response);

    if (!response.ok) {
      const text = data ? '' : await parseTextSafe(response);
      let message = data?.error || text || `${options?.method || 'GET'} ${url} failed.`;

      if (response.status === 404 && String(url).startsWith('/api/auth/')) {
        message = 'Auth API not found. Please restart `node server/index.js` so the new login routes load.';
      }

      if (!data && !text && response.status >= 500) {
        message = `Server error (${response.status}). Check the terminal running node server/index.js.`;
      }

      throw new Error(message);
    }

    return data;
  }

  async function register(payload) {
    const data = await request('/api/auth/register', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });

    if (data?.token) {
      setSessionToken(data.token);
    }

    return data;
  }

  async function login(payload) {
    const data = await request('/api/auth/login', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });

    if (data?.token) {
      setSessionToken(data.token);
    }

    return data;
  }

  async function logout() {
    if (!authToken) {
      clearSession();
      return { ok: true };
    }

    try {
      return await request('/api/auth/logout', {
        method: 'POST',
        headers: withAuthHeaders({
          'Content-Type': 'application/json'
        })
      });
    } finally {
      clearSession();
    }
  }

  async function getMe() {
    return request('/api/auth/me', {
      method: 'GET',
      headers: withAuthHeaders()
    });
  }

  async function getUserData() {
    const data = await request('/api/data', {
      method: 'GET',
      headers: withAuthHeaders()
    });

    return data?.data || null;
  }

  async function saveUserData(payload) {
    return request('/api/data', {
      method: 'PUT',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify({
        data: payload || {}
      })
    });
  }

  async function sendChat(payload) {
    return request('/api/chat', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });
  }

  async function extractApplication(payload) {
    return request('/api/ai/extract-application', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });
  }

  async function generateReferralSuggestion(payload) {
    return request('/api/ai/referral-suggestion', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });
  }

  async function forgotPassword(payload) {
    return request('/api/auth/forgot-password', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });
  }

  async function resetPassword(payload) {
    return request('/api/auth/reset-password', {
      method: 'POST',
      headers: withAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify(payload || {})
    });
  }

  restoreSessionFromStorage();

  window.LucyApi = {
    sendChat,
    extractApplication,
    generateReferralSuggestion,
    register,
    login,
    forgotPassword,
    resetPassword,
    logout,
    getMe,
    getUserData,
    saveUserData,
    restoreSessionFromStorage,
    clearSession,
    hasSession: function () {
      return !!authToken;
    }
  };
})();
