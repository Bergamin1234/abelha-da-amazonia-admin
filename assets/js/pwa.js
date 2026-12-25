/**
 * Abelha da Amazônia Admin — Gerenciador de Instalação PWA & Service Worker
 * - Registra sw.js mínimo (sem cache agressivo)
 * - Captura beforeinstallprompt no Android / Chrome / Edge
 * - Exibe mini-modal no iOS (Safari) com instruções para Adicionar à Tela de Início
 * - Auto-oculta botões quando acessado pelo app instalado (display-mode: standalone)
 */
(function () {
  'use strict';

  const DISMISS_KEY = 'abz_admin_pwa_dismissed_v1';
  let deferredPrompt = null;

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.navigator.standalone === true ||
      document.referrer.startsWith('android-app://')
    );
  }

  function isIOS() {
    const ua = window.navigator.userAgent || '';
    const iOSDevice = /iPad|iPhone|iPod/.test(ua);
    const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    return (iOSDevice || iPadOS) && !window.MSStream;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    syncVisibility();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    hideAllInstallUI();
    closeHelpModal();
  });

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  function hideAllInstallUI() {
    document.querySelectorAll('[data-pwa-install]').forEach((el) => {
      el.classList.add('pwa-hidden');
    });
    const badge = document.getElementById('pwaFloatingBadge');
    if (badge) badge.classList.add('pwa-hidden');
  }

  function syncVisibility() {
    if (isStandalone()) {
      hideAllInstallUI();
      return;
    }

    document.querySelectorAll('[data-pwa-install]').forEach((el) => {
      el.classList.remove('pwa-hidden');
    });

    const badge = document.getElementById('pwaFloatingBadge');
    if (badge) {
      const dismissed = sessionStorage.getItem(DISMISS_KEY) === '1';
      badge.classList.toggle('pwa-hidden', dismissed);
    }
  }

  function ensureHelpModal() {
    let backdrop = document.getElementById('pwaIosModal');
    if (backdrop) return backdrop;

    const ios = isIOS();
    const leadText = ios
      ? "Toque em Compartilhar e depois em 'Adicionar à Tela de Início'"
      : "Toque em Compartilhar (ou no menu ⋮ do navegador) e depois em 'Adicionar à Tela de Início'";

    const step1Text = ios
      ? 'Na barra do Safari, toque no ícone <strong>Compartilhar</strong> <i class="fas fa-arrow-up-from-bracket text-amber-400"></i>.'
      : 'Abra o menu do navegador (ícone <strong>⋮</strong> ou <strong>Compartilhar</strong>).';

    backdrop = document.createElement('div');
    backdrop.id = 'pwaIosModal';
    backdrop.className = 'pwa-ios-backdrop no-print';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'pwaIosModalTitle');

    backdrop.innerHTML = `
      <div class="pwa-ios-dialog">
        <button type="button" class="pwa-ios-close" data-pwa-close aria-label="Fechar">✕</button>
        <div class="pwa-ios-header">
          <img src="assets/img/pwa-icon-192.png" alt="Abelha Admin" class="pwa-ios-icon">
          <div>
            <h3 class="pwa-ios-title" id="pwaIosModalTitle">Instalar App Admin</h3>
            <p class="pwa-ios-subtitle">Central de Pedidos, Estoque e PDV</p>
          </div>
        </div>
        <div class="pwa-ios-lead">${leadText}</div>
        <ol class="pwa-ios-steps">
          <li><span class="pwa-step-num">1</span><span>${step1Text}</span></li>
          <li><span class="pwa-step-num">2</span><span>Toque em <strong>Adicionar à Tela de Início</strong> (ou <strong>Instalar aplicativo</strong>) e confirme.</span></li>
        </ol>
        <button type="button" class="pwa-ios-ok-btn" data-pwa-close>Entendi</button>
      </div>
    `;

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-pwa-close]')) {
        closeHelpModal();
      }
    });

    document.body.appendChild(backdrop);
    return backdrop;
  }

  function openHelpModal() {
    const modal = ensureHelpModal();
    modal.classList.add('open');
  }

  function closeHelpModal() {
    const modal = document.getElementById('pwaIosModal');
    if (modal) modal.classList.remove('open');
  }

  async function handleInstallClick(event) {
    if (event) event.preventDefault();
    if (isStandalone()) {
      hideAllInstallUI();
      return;
    }

    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          hideAllInstallUI();
        }
      } catch {
        openHelpModal();
      }
      return;
    }

    openHelpModal();
  }

  function mountFloatingBadge() {
    if (isStandalone() || document.getElementById('pwaFloatingBadge')) return;
    if (sessionStorage.getItem(DISMISS_KEY) === '1') return;

    const badge = document.createElement('div');
    badge.id = 'pwaFloatingBadge';
    badge.className = 'pwa-floating-badge no-print';
    badge.innerHTML = `
      <button type="button" class="pwa-floating-trigger" aria-label="Baixar App Admin">
        <i class="fas fa-mobile-screen-button" aria-hidden="true"></i>
        <span>Baixar App</span>
      </button>
      <button type="button" class="pwa-floating-close" aria-label="Dispensar aviso" title="Fechar">×</button>
    `;

    badge.querySelector('.pwa-floating-trigger').addEventListener('click', handleInstallClick);
    badge.querySelector('.pwa-floating-close').addEventListener('click', () => {
      sessionStorage.setItem(DISMISS_KEY, '1');
      badge.classList.add('pwa-hidden');
    });

    document.body.appendChild(badge);
  }

  function bindTriggers() {
    document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
      if (btn.dataset.pwaBound === '1') return;
      btn.dataset.pwaBound = '1';
      btn.addEventListener('click', handleInstallClick);
    });
  }

  function init() {
    bindTriggers();
    mountFloatingBadge();
    syncVisibility();

    const mq = window.matchMedia('(display-mode: standalone)');
    if (mq && typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncVisibility);
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeHelpModal();
    });
  }

  registerServiceWorker();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
