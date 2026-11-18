/**
 * Abelha da Amazônia Admin — Helpers de Interface (UI)
 */

window.AdminUI = (() => {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function orderStatusBadge(status) {
    const map = {
      Pago: ['status-pago', 'fa-check-circle'],
      'Em Separação': ['status-separacao', 'fa-box-open'],
      Enviado: ['status-enviado', 'fa-truck-fast'],
      Entregue: ['status-entregue', 'fa-circle-check'],
      Cancelado: ['status-cancelado', 'fa-ban'],
      Pendente: ['status-pendente', 'fa-clock']
    };
    const [cls, icon] = map[status] || map.Pendente;
    return `<span class="badge-status ${cls}"><i class="fas ${icon}"></i> ${escapeHtml(status || 'Pendente')}</span>`;
  }

  function messageStatusBadge(status) {
    const map = {
      'Não Lida': ['msg-nao-lida', 'fa-envelope'],
      'Em Atendimento': ['msg-atendimento', 'fa-headset'],
      Respondida: ['msg-respondida', 'fa-check-double'],
      Arquivada: ['msg-arquivada', 'fa-box-archive']
    };
    const [cls, icon] = map[status] || map['Não Lida'];
    return `<span class="badge-status ${cls}"><i class="fas ${icon}"></i> ${escapeHtml(status || 'Não Lida')}</span>`;
  }

  function buildWhatsAppUrl(phone, text) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return null;
    const normalized = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text || '')}`;
  }

  function buildMailtoUrl(email, subject, body) {
    if (!email) return null;
    return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`;
  }

  let toastTimer = null;
  function showToast(message, type = 'info') {
    let el = document.getElementById('admin-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'admin-toast';
      document.body.appendChild(el);
    }

    const styles = {
      success: 'bg-slate-900 text-white border-l-4 border-emerald-500',
      error: 'bg-slate-900 text-white border-l-4 border-red-500',
      warning: 'bg-slate-900 text-white border-l-4 border-amber-500',
      info: 'bg-slate-900 text-white border-l-4 border-sky-500'
    };
    const icons = {
      success: 'fa-check-circle text-emerald-400',
      error: 'fa-circle-exclamation text-red-400',
      warning: 'fa-triangle-exclamation text-amber-400',
      info: 'fa-circle-info text-sky-400'
    };

    el.className = `fixed bottom-5 right-5 z-[9999] max-w-sm px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-semibold transition-all duration-300 ${styles[type] || styles.info}`;
    el.innerHTML = `<i class="fas ${icons[type] || icons.info} text-base"></i><span>${escapeHtml(message)}</span>`;
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(16px)';
    }, 3500);
  }

  return {
    escapeHtml,
    formatCurrency,
    formatDate,
    orderStatusBadge,
    messageStatusBadge,
    buildWhatsAppUrl,
    buildMailtoUrl,
    showToast
  };
})();
