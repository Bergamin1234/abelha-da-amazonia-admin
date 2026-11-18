/**
 * Abelha da Amazônia Admin — Camada de Acesso a Dados (Repository Pattern)
 * Responsável exclusivamente por persistência, leitura, validação e backup/restauração.
 */

window.AdminRepository = (() => {
  'use strict';

  const KEYS = {
    PRODUCTS: 'abz_admin_products_v1',
    ORDERS: 'abz_admin_orders_v1',
    MESSAGES: 'abz_admin_messages_v1',
    SETTINGS: 'abz_admin_settings_v1'
  };

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      console.error(`[AdminRepository] Erro ao ler chave "${key}":`, err);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`[AdminRepository] Erro ao salvar chave "${key}":`, err);
      throw new Error('Não foi possível salvar os dados no navegador (limite de armazenamento atingido).');
    }
  }

  function init() {
    if (!localStorage.getItem(KEYS.PRODUCTS)) {
      safeWrite(KEYS.PRODUCTS, window.AdminSeed.DEFAULT_PRODUCTS);
    }
    if (!localStorage.getItem(KEYS.ORDERS)) {
      safeWrite(KEYS.ORDERS, window.AdminSeed.DEFAULT_ORDERS);
    }
    if (!localStorage.getItem(KEYS.MESSAGES)) {
      safeWrite(KEYS.MESSAGES, window.AdminSeed.DEFAULT_MESSAGES);
    }
    if (!localStorage.getItem(KEYS.SETTINGS)) {
      safeWrite(KEYS.SETTINGS, window.AdminSeed.DEFAULT_SETTINGS);
    }
  }

  function getProducts() {
    init();
    return safeRead(KEYS.PRODUCTS, window.AdminSeed.DEFAULT_PRODUCTS) || [];
  }

  function saveProducts(products) {
    if (!Array.isArray(products)) throw new Error('Lista de produtos inválida.');
    return safeWrite(KEYS.PRODUCTS, products);
  }

  function getOrders() {
    init();
    return safeRead(KEYS.ORDERS, window.AdminSeed.DEFAULT_ORDERS) || [];
  }

  function saveOrders(orders) {
    if (!Array.isArray(orders)) throw new Error('Lista de pedidos inválida.');
    return safeWrite(KEYS.ORDERS, orders);
  }

  function getMessages() {
    init();
    return safeRead(KEYS.MESSAGES, window.AdminSeed.DEFAULT_MESSAGES) || [];
  }

  function saveMessages(messages) {
    if (!Array.isArray(messages)) throw new Error('Lista de mensagens inválida.');
    return safeWrite(KEYS.MESSAGES, messages);
  }

  function getSettings() {
    init();
    return {
      ...window.AdminSeed.DEFAULT_SETTINGS,
      ...(safeRead(KEYS.SETTINGS, {}) || {})
    };
  }

  function saveSettings(settings) {
    const merged = { ...getSettings(), ...settings };
    safeWrite(KEYS.SETTINGS, merged);
    return merged;
  }

  function exportBackup() {
    return {
      app: 'Abelha da Amazônia — Painel Administrativo',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      products: getProducts(),
      orders: getOrders(),
      messages: getMessages(),
      settings: getSettings()
    };
  }

  function importBackup(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Arquivo JSON inválido para restauração.');
    }
    let importedCount = 0;
    if (Array.isArray(payload.products)) {
      saveProducts(payload.products);
      importedCount++;
    }
    if (Array.isArray(payload.orders)) {
      saveOrders(payload.orders);
      importedCount++;
    }
    if (Array.isArray(payload.messages)) {
      saveMessages(payload.messages);
      importedCount++;
    }
    if (payload.settings && typeof payload.settings === 'object') {
      saveSettings(payload.settings);
      importedCount++;
    }
    if (importedCount === 0) {
      throw new Error('O arquivo selecionado não contém dados compatíveis (products, orders, messages ou settings).');
    }
    return true;
  }

  function resetToDefaults() {
    safeWrite(KEYS.PRODUCTS, window.AdminSeed.DEFAULT_PRODUCTS);
    safeWrite(KEYS.ORDERS, window.AdminSeed.DEFAULT_ORDERS);
    safeWrite(KEYS.MESSAGES, window.AdminSeed.DEFAULT_MESSAGES);
    safeWrite(KEYS.SETTINGS, window.AdminSeed.DEFAULT_SETTINGS);
  }

  init();

  return {
    getProducts,
    saveProducts,
    getOrders,
    saveOrders,
    getMessages,
    saveMessages,
    getSettings,
    saveSettings,
    exportBackup,
    importBackup,
    resetToDefaults
  };
})();
