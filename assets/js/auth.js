/**
 * Abelha da Amazônia Admin — Serviço de Autenticação
 */

window.AdminAuth = (() => {
  'use strict';

  const KEYS = {
    SESSION: 'abz_admin_standalone_session',
    CREDS: 'abz_admin_standalone_creds'
  };

  const DEFAULT_CREDS = {
    username: 'admin',
    password: 'admin123',
    name: 'Administrador Abelha da Amazônia',
    lastLogin: null
  };

  function init() {
    if (!localStorage.getItem(KEYS.CREDS)) {
      localStorage.setItem(KEYS.CREDS, JSON.stringify(DEFAULT_CREDS));
    }
  }

  function getCredentials() {
    init();
    try {
      return JSON.parse(localStorage.getItem(KEYS.CREDS)) || { ...DEFAULT_CREDS };
    } catch {
      return { ...DEFAULT_CREDS };
    }
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(KEYS.SESSION) || localStorage.getItem(KEYS.SESSION);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (session.expiresAt && Date.now() > session.expiresAt) {
        clearSession();
        return null;
      }
      return session;
    } catch {
      return null;
    }
  }

  function clearSession() {
    sessionStorage.removeItem(KEYS.SESSION);
    localStorage.removeItem(KEYS.SESSION);
  }

  function isAuthenticated() {
    const session = getSession();
    return Boolean(session && session.token);
  }

  function login(username, password, rememberMe = false) {
    init();
    const creds = getCredentials();
    const cleanUser = String(username || '').trim();

    if (cleanUser === creds.username && String(password || '') === creds.password) {
      const ttlMs = rememberMe ? 1000 * 60 * 60 * 24 * 7 : 1000 * 60 * 60 * 12;
      const session = {
        username: creds.username,
        name: creds.name || 'Administrador',
        token: 'abz_' + Math.random().toString(36).slice(2) + '_' + Date.now(),
        loginAt: new Date().toISOString(),
        expiresAt: Date.now() + ttlMs
      };

      clearSession();
      if (rememberMe) {
        localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
      } else {
        sessionStorage.setItem(KEYS.SESSION, JSON.stringify(session));
      }

      creds.lastLogin = session.loginAt;
      localStorage.setItem(KEYS.CREDS, JSON.stringify(creds));
      return { success: true, session };
    }

    return { success: false, message: 'Usuário ou senha incorretos.' };
  }

  function logout() {
    clearSession();
    window.location.href = 'login.html';
  }

  function updatePassword(currentPassword, newPassword) {
    const creds = getCredentials();
    if (String(currentPassword || '') !== creds.password) {
      return { success: false, message: 'A senha atual informada está incorreta.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: 'A nova senha deve ter pelo menos 6 caracteres.' };
    }
    creds.password = newPassword;
    localStorage.setItem(KEYS.CREDS, JSON.stringify(creds));
    return { success: true, message: 'Senha de acesso atualizada com sucesso!' };
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  function redirectIfAuthenticated() {
    if (isAuthenticated()) {
      window.location.href = 'index.html';
      return true;
    }
    return false;
  }

  init();

  return {
    login,
    logout,
    isAuthenticated,
    getSession,
    updatePassword,
    requireAuth,
    redirectIfAuthenticated
  };
})();
