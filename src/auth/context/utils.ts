import axios from 'src/lib/axios';

import { ACCESS_TOKEN_KEY, AUTH_SESSION_CHANGED_EVENT } from './constant';

/**
 * 设置当前认证会话
 */
export function setSession(accessToken: string | null) {
  if (accessToken) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  window.dispatchEvent(new Event(AUTH_SESSION_CHANGED_EVENT));
}

/**
 * 获取 Access Token
 */
export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * 清除认证信息
 */
export function clearSession() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);

  window.dispatchEvent(new Event(AUTH_SESSION_CHANGED_EVENT));
}

/**
 * 设置 Axios Authorization Header
 */
export function configureAuthorization() {
  const token = getAccessToken();

  if (token) {
    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common.Authorization;
  }
}
