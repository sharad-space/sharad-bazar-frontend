import api, { clearAccessToken, getAccessToken, setAccessToken } from './api.js';

let currentSession = null;

export function getCurrentSession() {
  return getAccessToken() ? currentSession : null;
}

function getErrorMessage(error, fallback) {
  const body = error.response?.data;
  if (body?.errors && typeof body.errors === 'object') {
    return Object.values(body.errors).filter(Boolean).join(' ');
  }
  if (body?.message) return body.message;
  if (!error.response) return 'Cannot reach Sharad Bazar. Check that the server is running and try again.';
  return fallback;
}

export async function register(payload) {
  try {
    const response = await api.post('/api/v1/auth/register', payload);
    return response.data.data;
  } catch (error) {
    error.message = getErrorMessage(error, 'We could not create your account. Please try again.');
    throw error;
  }
}

export async function login(credentials) {
  try {
    const response = await api.post('/api/v1/auth/login', credentials);
    const result = response.data.data;
    if (!result?.accessToken || !result?.tokenType || result.tokenType.toLowerCase() !== 'bearer') {
      throw new Error('The server returned an invalid login response. Please try again.');
    }

    const session = {
      accessToken: result.accessToken,
      tokenType: result.tokenType,
      userId: result.userId,
      email: result.email,
      role: result.role,
    };
    setAccessToken(session.accessToken);
    currentSession = session;
    return session;
  } catch (error) {
    if (error.response) {
      error.message = getErrorMessage(error, 'We could not sign you in. Please try again.');
    }
    throw error;
  }
}

export function logout() {
  clearAccessToken();
  currentSession = null;
}
