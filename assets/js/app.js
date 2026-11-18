/**
 * Abelha da Amazônia Admin — Controlador Principal da Interface (App)
 */

window.AdminApp = (() => {
  'use strict';

  const Repo = window.AdminRepository;
  const Auth = window.AdminAuth;
  const UI = window.AdminUI;
  const { ProductService, OrderService, MessageService, ClientService, AnalyticsService } = window.AdminServices;

  const state = {
    tab: 'dashboard',
    orderStatus: 'all',
    orderSearch: '',
    msgStatus: 'all',
    msgCategory: 'all',
    msgSearch: '',
    selectedMsgId: null,
    prodCategory: 'all',
    prodSearch: '',
    clientSearch: '',
    posCart: []
  };

  function init() {
    if (!Auth.requireAuth()) return;
    bindHeaderAndNav();
    bindFilters();
    loadSettingsForm();
    refreshAll();
  }

  function bindHeaderAndNav() {
    const session = Auth.getSession();
    const userEl = document.getElementById('admin-user-name');
    if (userEl && session) userEl.textContent = session.name || session.username;

    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab(btn.getAttribute('data-tab'));
      });
    });
  }

  function bindFilters() {
    document.getElementById('orders-search')?.addEventListener('input', (e) => {
      state.orderSearch = e.target.value;
      renderOrders();
    });

    document.getElementById('messages-search')?.addEventListener('input', (e) => {
      state.msgSearch = e.target.value;
      renderMessages();
    });

    document.getElementById('messages-category-filter')?.addEventListener('change', (e) => {
      state.msgCategory = e.target.value;
      renderMessages();
    });

    document.getElementById('products-search')?.addEventListener('input', (e) => {
      state.prodSearch = e.target.value;
      renderProducts();
    });

    document.getElementById('products-category-filter')?.addEventListener('change', (e) => {
      state.prodCategory = e.target.value;
      renderProducts();
    });

    document.getElementById('clients-search')?.addEventListener('input', (e) => {
      state.clientSearch = e.target.value;
      renderClients();
    });

    document.getElementById('import-backup-input')?.addEventListener('change', handleBackupImport);
  }

  function switchTab(tab) {
    state.tab = tab;

    const titles = {
      dashboard: 'Visão Geral Executiva',
      orders: 'Pedidos & Gestão de Vendas',
      messages: 'Central de Mensagens & Atendimento',
      products: 'Catálogo de Produtos & Estoque',
      pos: 'Ponto de Venda (PDV / WhatsApp)',
      clients: 'Base de Clientes (CRM)',
      settings: 'Configurações, Segurança & Backup'
    };

    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.textContent = titles[tab] || 'Painel Administrativo';

    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });

    document.querySelectorAll('.admin-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `section-${tab}`);
    });

    closeMobileSidebar();
    refreshAll();
  }

  function toggleMobileSidebar() {
    document.getElementById('admin-sidebar')?.classList.toggle('-translate-x-full');
    document.getElementById('sidebar-backdrop')?.classList.toggle('hidden');
  }

  function closeMobileSidebar() {
    if (window.innerWidth < 1024) {
      document.getElementById('admin-sidebar')?.classList.add('-translate-x-full');
      document.getElementById('sidebar-backdrop')?.classList.add('hidden');
    }
  }

  function updateBadges() {
    const unread = MessageService.countUnread();
    const pendingOrders = OrderService.list({ status: 'Pendente' }).length;

    const msgBadge = document.getElementById('sidebar-msg-badge');
    if (msgBadge) {
      msgBadge.textContent = unread;
      msgBadge.classList.toggle('hidden', unread === 0);
    }

    const ordBadge = document.getElementById('sidebar-orders-badge');
    if (ordBadge) {
      ordBadge.textContent = pendingOrders;
      ordBadge.classList.toggle('hidden', pendingOrders === 0);
    }
  }

  function refreshAll() {
    updateBadges();
    renderDashboard();
    renderOrders();
    renderMessages();
    renderProducts();
    renderPOS();
    renderClients();
  }

  // =========================================================================
  // 1. DASHBOARD
  // =========================================================================
  function renderDashboard() {
    const stats = AnalyticsService.getSummary();

    document.getElementById('kpi-revenue').textContent = UI.formatCurrency(stats.totalRevenue);
    document.getElementById('kpi-pending-revenue').textContent = `Pendentes: ${UI.formatCurrency(stats.pendingRevenue)}`;
    document.getElementById('kpi-orders').textContent = stats.totalOrders;
    document.getElementById('kpi-pending-orders').textContent = `${stats.pendingOrdersCount} pendente(s)`;
    document.getElementById('kpi-messages').textContent = stats.unreadMessages;
    document.getElementById('kpi-messages-total').textContent = `${stats.totalMessages} no total`;
    document.getElementById('kpi-low-stock').textContent = stats.lowStockCount;
    document.getElementById('kpi-avg-ticket').textContent = `Ticket médio: ${UI.formatCurrency(stats.avgTicket)}`;

    // Pipeline por Status
    const pipelineEl = document.getElementById('dashboard-status-pipeline');
    if (pipelineEl) {
      const entries = Object.entries(stats.byStatus);
      pipelineEl.innerHTML = entries
        .map(
          ([status, count]) => `
          <button onclick="AdminApp.filterOrders('${status}'); AdminApp.switchTab('orders')" class="p-3 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 transition text-left cursor-pointer">
            <div class="text-[11px] font-semibold text-slate-500">${UI.escapeHtml(status)}</div>
            <div class="text-xl font-bold font-serif text-slate-900 mt-0.5">${count}</div>
          </button>
        `
        )
        .join('');
    }

    // Últimos Pedidos
    const recentOrders = OrderService.list().slice(0, 5);
    const recentTbody = document.getElementById('dashboard-recent-orders');
    if (recentTbody) {
      recentTbody.innerHTML = recentOrders.length
        ? recentOrders
            .map(
              (o) => `
            <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
              <td class="py-3 px-4 font-mono font-bold text-amber-700">#${UI.escapeHtml(o.id)}</td>
              <td class="py-3 px-4 font-semibold text-slate-900">${UI.escapeHtml(o.customer?.name)}</td>
              <td class="py-3 px-4 font-bold text-slate-900">${UI.formatCurrency(o.total)}</td>
              <td class="py-3 px-4">${UI.orderStatusBadge(o.status)}</td>
              <td class="py-3 px-4 text-right">
                <button onclick="AdminApp.openOrderDetail('${o.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer">Abrir</button>
              </td>
            </tr>
          `
            )
            .join('')
        : `<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Nenhum pedido registrado.</td></tr>`;
    }

    // Últimas Mensagens
    const recentMsgs = MessageService.list().slice(0, 4);
    const msgsBox = document.getElementById('dashboard-recent-messages');
    if (msgsBox) {
      msgsBox.innerHTML = recentMsgs.length
        ? recentMsgs
            .map(
              (m) => `
            <div onclick="AdminApp.openMessageInTab('${m.id}')" class="p-3.5 rounded-xl border ${m.status === 'Não Lida' ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-200'} hover:border-amber-400 transition cursor-pointer">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-xs font-bold text-slate-900 truncate">${UI.escapeHtml(m.senderName)}</span>
                ${UI.messageStatusBadge(m.status)}
              </div>
              <div class="text-xs font-semibold text-amber-800 truncate">${UI.escapeHtml(m.subject)}</div>
              <p class="text-[11px] text-slate-500 line-clamp-2 mt-1">${UI.escapeHtml(m.body)}</p>
              <div class="text-[10px] text-slate-400 mt-2 flex items-center justify-between">
                <span><i class="fas fa-tag mr-1"></i>${UI.escapeHtml(m.channel)} • ${UI.escapeHtml(m.category)}</span>
                <span>${UI.formatDate(m.createdAt)}</span>
              </div>
            </div>
          `
            )
            .join('')
        : `<p class="text-center text-xs text-slate-400 py-8">Nenhuma mensagem na caixa de entrada.</p>`;
    }
  }

  // =========================================================================
  // 2. PEDIDOS & VENDAS
  // =========================================================================
  function filterOrders(status) {
    state.orderStatus = status;
    document.querySelectorAll('.order-filter-chip').forEach((btn) => {
      const active = btn.getAttribute('data-status') === status;
      btn.className = active
        ? 'order-filter-chip px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-white cursor-pointer'
        : 'order-filter-chip px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer';
    });
    renderOrders();
  }

  function renderOrders() {
    const orders = OrderService.list({ status: state.orderStatus, search: state.orderSearch });
    const countEl = document.getElementById('orders-count');
    if (countEl) countEl.textContent = `${orders.length} pedido(s) encontrado(s)`;

    const tbody = document.getElementById('orders-tbody');
    if (!tbody) return;

    if (orders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="py-12 text-center text-xs text-slate-400"><i class="fas fa-inbox text-2xl block mb-2 text-slate-300"></i>Nenhum pedido encontrado para este filtro.</td></tr>`;
      return;
    }

    tbody.innerHTML = orders
      .map(
        (o) => `
      <tr class="border-b border-slate-100 hover:bg-slate-50/80 text-xs">
        <td class="py-3 px-4">
          <div class="font-mono font-bold text-amber-700">#${UI.escapeHtml(o.id)}</div>
          <div class="text-[10px] text-slate-400">${UI.escapeHtml(o.channel || 'Loja Online')}</div>
        </td>
        <td class="py-3 px-4">
          <div class="font-bold text-slate-900">${UI.escapeHtml(o.customer?.name)}</div>
          <div class="text-[11px] text-slate-500">${UI.escapeHtml(o.customer?.phone || o.customer?.email || '-')}</div>
        </td>
        <td class="py-3 px-4 text-slate-600">${UI.formatDate(o.createdAt)}</td>
        <td class="py-3 px-4 font-mono text-[11px] text-slate-600">${o.trackingCode ? UI.escapeHtml(o.trackingCode) : '<span class="text-slate-300">—</span>'}</td>
        <td class="py-3 px-4 uppercase text-[11px] font-semibold text-slate-600">${UI.escapeHtml(o.paymentMethod || 'pix')}</td>
        <td class="py-3 px-4 font-bold text-slate-900">${UI.formatCurrency(o.total)}</td>
        <td class="py-3 px-4">
          <select onchange="AdminApp.changeOrderStatus('${o.id}', this.value)" class="text-[11px] font-bold py-1 px-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-amber-500">
            ${OrderService.VALID_STATUSES.map(
              (s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`
            ).join('')}
          </select>
        </td>
        <td class="py-3 px-4 text-right whitespace-nowrap space-x-1">
          <button onclick="AdminApp.openOrderDetail('${o.id}')" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title="Ver detalhes e rastreio">
            <i class="fas fa-eye"></i>
          </button>
          <button onclick="AdminApp.notifyOrderWhatsApp('${o.id}')" class="p-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-700 cursor-pointer" title="Notificar cliente no WhatsApp">
            <i class="fab fa-whatsapp"></i>
          </button>
          <button onclick="AdminApp.printOrderReceipt('${o.id}')" class="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 cursor-pointer" title="Imprimir recibo / etiqueta">
            <i class="fas fa-print"></i>
          </button>
        </td>
      </tr>
    `
      )
      .join('');
  }

  function changeOrderStatus(orderId, newStatus) {
    try {
      OrderService.updateStatus(orderId, newStatus);
      UI.showToast(`Pedido #${orderId} atualizado para "${newStatus}".`, 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function openOrderDetail(orderId) {
    const order = OrderService.findById(orderId);
    if (!order) return;

    const a = order.customer?.address || {};
    const content = document.getElementById('order-detail-content');
    content.innerHTML = `
      <div class="space-y-5">
        <div class="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span class="font-mono text-xs font-bold text-amber-600">#${UI.escapeHtml(order.id)} • ${UI.escapeHtml(order.channel || 'Loja Online')}</span>
            <h3 class="text-lg font-bold font-serif text-slate-900 mt-0.5">${UI.escapeHtml(order.customer?.name)}</h3>
            <span class="text-xs text-slate-500">${UI.formatDate(order.createdAt)}</span>
          </div>
          <div>${UI.orderStatusBadge(order.status)}</div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div class="space-y-1">
            <h5 class="font-bold text-[11px] uppercase tracking-wider text-amber-800">Contato</h5>
            <p class="font-semibold text-slate-900">${UI.escapeHtml(order.customer?.name)}</p>
            <p class="text-slate-600">WhatsApp: ${UI.escapeHtml(order.customer?.phone || 'Não informado')}</p>
            <p class="text-slate-600">E-mail: ${UI.escapeHtml(order.customer?.email || 'Não informado')}</p>
            <p class="text-slate-600">CPF: ${UI.escapeHtml(order.customer?.cpf || 'Não informado')}</p>
          </div>
          <div class="space-y-1">
            <h5 class="font-bold text-[11px] uppercase tracking-wider text-amber-800">Entrega</h5>
            <p class="text-slate-800">${UI.escapeHtml(a.street || '')}${a.number ? ', ' + UI.escapeHtml(a.number) : ''}${a.complement ? ' - ' + UI.escapeHtml(a.complement) : ''}</p>
            <p class="text-slate-600">${UI.escapeHtml(a.neighborhood || '')} ${a.city ? '• ' + UI.escapeHtml(a.city) + '/' + UI.escapeHtml(a.state || '') : ''}</p>
            <p class="text-slate-600">CEP: ${UI.escapeHtml(a.cep || '-')}</p>
            <p class="text-slate-600">Envio: <strong>${UI.escapeHtml(order.shippingMethod || 'Padrão')}</strong></p>
          </div>
        </div>

        <div>
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">Itens do Pedido</h5>
          <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            ${(order.items || [])
              .map(
                (i) => `
              <div class="flex items-center justify-between p-3 bg-white text-xs">
                <div class="flex items-center gap-3">
                  <img src="${UI.escapeHtml(i.image || 'assets/img/products/mel-pote-1kg.jpg')}" class="w-10 h-10 rounded-lg object-cover border border-slate-200" alt="">
                  <div>
                    <div class="font-bold text-slate-900">${UI.escapeHtml(i.name)}</div>
                    <div class="text-[11px] text-slate-500">${i.quantity} un × ${UI.formatCurrency(i.price)}</div>
                  </div>
                </div>
                <div class="font-bold text-slate-900">${UI.formatCurrency(i.price * i.quantity)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <form onsubmit="AdminApp.saveOrderTracking(event, '${order.id}')" class="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 space-y-3 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-amber-950 mb-1">Código de Rastreio (Correios)</label>
              <input type="text" id="detail-tracking-code" value="${UI.escapeHtml(order.trackingCode || '')}" placeholder="Ex: RO982347123BR"
                     class="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl font-mono uppercase focus:outline-none focus:border-amber-600">
            </div>
            <div>
              <label class="block font-bold text-amber-950 mb-1">Observações Internas / Entrega</label>
              <input type="text" id="detail-order-notes" value="${UI.escapeHtml(order.notes || '')}" placeholder="Notas sobre o pedido..."
                     class="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl focus:outline-none focus:border-amber-600">
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold cursor-pointer">
              <i class="fas fa-save mr-1"></i> Salvar Rastreio e Notas
            </button>
          </div>
        </form>

        <div class="space-y-1 text-xs pt-2 border-t border-slate-200">
          <div class="flex justify-between text-slate-600"><span>Subtotal:</span><span class="font-semibold">${UI.formatCurrency(order.subtotal)}</span></div>
          ${order.discount > 0 ? `<div class="flex justify-between text-emerald-700"><span>Desconto:</span><span class="font-semibold">- ${UI.formatCurrency(order.discount)}</span></div>` : ''}
          <div class="flex justify-between text-slate-600"><span>Frete:</span><span class="font-semibold">${order.shipping === 0 ? 'Grátis' : UI.formatCurrency(order.shipping)}</span></div>
          <div class="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
            <span>Total do Pedido:</span>
            <span class="text-amber-700 font-serif">${UI.formatCurrency(order.total)}</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button onclick="AdminApp.deleteOrder('${order.id}')" class="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold cursor-pointer">
            <i class="fas fa-trash-alt mr-1"></i> Excluir Pedido
          </button>
          <div class="flex flex-wrap gap-2">
            <button onclick="AdminApp.printOrderReceipt('${order.id}')" class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer">
              <i class="fas fa-print mr-1"></i> Recibo / Etiqueta
            </button>
            <button onclick="AdminApp.notifyOrderWhatsApp('${order.id}')" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer">
              <i class="fab fa-whatsapp mr-1"></i> Enviar WhatsApp
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('order-detail-modal').classList.remove('hidden');
  }

  function closeOrderDetail() {
    document.getElementById('order-detail-modal')?.classList.add('hidden');
  }

  function saveOrderTracking(e, orderId) {
    e.preventDefault();
    try {
      const trackingCode = document.getElementById('detail-tracking-code').value;
      const notes = document.getElementById('detail-order-notes').value;
      OrderService.updateTrackingAndNotes(orderId, { trackingCode, notes });
      UI.showToast('Rastreio e observações salvos com sucesso!', 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function notifyOrderWhatsApp(orderId) {
    const order = OrderService.findById(orderId);
    if (!order || !order.customer?.phone) {
      UI.showToast('Este pedido não possui telefone/WhatsApp cadastrado.', 'warning');
      return;
    }
    const trackingLine = order.trackingCode ? `\n📦 Código de Rastreio: *${order.trackingCode}*` : '';
    const msg =
      `Olá ${order.customer.name}! 🐝 Aqui é da *Abelha da Amazônia*.\n\n` +
      `Atualização do seu pedido *#${order.id}*:\n` +
      `• Status: *${order.status}*\n` +
      `• Valor Total: *${UI.formatCurrency(order.total)}*${trackingLine}\n\n` +
      `Qualquer dúvida, estamos à disposição! 🍯`;
    const url = UI.buildWhatsAppUrl(order.customer.phone, msg);
    if (url) window.open(url, '_blank');
  }

  function printOrderReceipt(orderId) {
    const order = OrderService.findById(orderId);
    if (!order) return;
    const settings = Repo.getSettings();
    const a = order.customer?.address || {};

    const printArea = document.getElementById('print-area');
    printArea.innerHTML = `
      <div class="max-w-xl mx-auto text-slate-900 space-y-6 p-4">
        <div class="flex items-center justify-between border-b-2 border-slate-900 pb-4">
          <div>
            <h1 class="text-xl font-bold font-serif">${UI.escapeHtml(settings.companyName)}</h1>
            <p class="text-xs text-slate-600">${UI.escapeHtml(settings.address)}</p>
            <p class="text-xs text-slate-600">${UI.escapeHtml(settings.phone)} • ${UI.escapeHtml(settings.email)}</p>
          </div>
          <div class="text-right">
            <div class="text-xs font-bold uppercase text-slate-500">Pedido</div>
            <div class="text-lg font-mono font-bold">#${UI.escapeHtml(order.id)}</div>
            <div class="text-[11px] text-slate-500">${UI.formatDate(order.createdAt)}</div>
          </div>
        </div>

        <div class="border border-slate-300 rounded-xl p-4 text-xs space-y-1">
          <div class="font-bold uppercase text-[10px] tracking-wider text-slate-500">Etiqueta do Destinatário</div>
          <div class="text-sm font-bold">${UI.escapeHtml(order.customer?.name)}</div>
          <div>${UI.escapeHtml(a.street || '')}${a.number ? ', ' + UI.escapeHtml(a.number) : ''}${a.complement ? ' - ' + UI.escapeHtml(a.complement) : ''}</div>
          <div>${UI.escapeHtml(a.neighborhood || '')} ${a.city ? '- ' + UI.escapeHtml(a.city) + '/' + UI.escapeHtml(a.state || '') : ''}</div>
          <div>CEP: ${UI.escapeHtml(a.cep || '-')} • Fone: ${UI.escapeHtml(order.customer?.phone || '-')}</div>
          ${order.trackingCode ? `<div class="font-mono font-bold pt-1">Rastreio: ${UI.escapeHtml(order.trackingCode)}</div>` : ''}
        </div>

        <table class="w-full text-xs border-collapse">
          <thead>
            <tr class="border-b border-slate-400 text-left">
              <th class="py-2">Produto</th>
              <th class="py-2 text-center">Qtd</th>
              <th class="py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${(order.items || [])
              .map(
                (i) => `
              <tr class="border-b border-slate-200">
                <td class="py-2">${UI.escapeHtml(i.name)}</td>
                <td class="py-2 text-center">${i.quantity}</td>
                <td class="py-2 text-right font-semibold">${UI.formatCurrency(i.price * i.quantity)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="text-right text-xs space-y-1">
          <div>Subtotal: ${UI.formatCurrency(order.subtotal)}</div>
          ${order.discount > 0 ? `<div>Desconto: - ${UI.formatCurrency(order.discount)}</div>` : ''}
          <div>Frete (${UI.escapeHtml(order.shippingMethod || 'Padrão')}): ${order.shipping === 0 ? 'Grátis' : UI.formatCurrency(order.shipping)}</div>
          <div class="text-base font-bold pt-1">Total: ${UI.formatCurrency(order.total)}</div>
        </div>
      </div>
    `;
    window.print();
  }

  function deleteOrder(orderId) {
    if (!confirm(`Deseja realmente excluir o pedido #${orderId}?`)) return;
    OrderService.remove(orderId);
    closeOrderDetail();
    UI.showToast(`Pedido #${orderId} removido.`, 'info');
    refreshAll();
  }

  // =========================================================================
  // 3. CENTRAL DE MENSAGENS & ATENDIMENTO
  // =========================================================================
  function filterMessages(status) {
    state.msgStatus = status;
    document.querySelectorAll('.msg-filter-chip').forEach((btn) => {
      const active = btn.getAttribute('data-status') === status;
      btn.className = active
        ? 'msg-filter-chip px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500 text-white cursor-pointer'
        : 'msg-filter-chip px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer';
    });
    renderMessages();
  }

  function openMessageInTab(msgId) {
    state.selectedMsgId = msgId;
    switchTab('messages');
    selectMessage(msgId);
  }

  function renderMessages() {
    const messages = MessageService.list({
      status: state.msgStatus,
      category: state.msgCategory,
      search: state.msgSearch
    });

    const listEl = document.getElementById('messages-list');
    const countEl = document.getElementById('messages-count');
    if (countEl) countEl.textContent = `${messages.length} mensagem(ns)`;
    if (!listEl) return;

    if (messages.length === 0) {
      listEl.innerHTML = `<div class="py-12 text-center text-xs text-slate-400"><i class="fas fa-envelope-open text-2xl block mb-2 text-slate-300"></i>Nenhuma mensagem encontrada.</div>`;
    } else {
      listEl.innerHTML = messages
        .map((m) => {
          const isSelected = String(state.selectedMsgId) === String(m.id);
          return `
            <div onclick="AdminApp.selectMessage('${m.id}')" class="p-4 rounded-2xl border transition cursor-pointer ${
              isSelected
                ? 'bg-amber-50 border-amber-500 shadow-xs'
                : m.status === 'Não Lida'
                ? 'bg-white border-amber-200 hover:border-amber-400'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="text-xs font-bold text-slate-900 truncate flex items-center gap-1.5">
                  ${m.status === 'Não Lida' ? '<span class="w-2 h-2 rounded-full bg-red-500 inline-block"></span>' : ''}
                  ${UI.escapeHtml(m.senderName)}
                </span>
                ${UI.messageStatusBadge(m.status)}
              </div>
              <div class="text-xs font-semibold text-amber-800 truncate">${UI.escapeHtml(m.subject)}</div>
              <p class="text-[11px] text-slate-500 line-clamp-2 mt-1">${UI.escapeHtml(m.body)}</p>
              <div class="flex items-center justify-between text-[10px] text-slate-400 mt-2.5 pt-2 border-t border-slate-100">
                <span>${UI.escapeHtml(m.channel)} • ${UI.escapeHtml(m.category)}</span>
                <span>${UI.formatDate(m.createdAt)}</span>
              </div>
            </div>
          `;
        })
        .join('');
    }

    if (state.selectedMsgId) {
      const current = MessageService.findById(state.selectedMsgId);
      if (current) renderMessageReader(current);
      else renderEmptyMessageReader();
    } else if (messages.length > 0) {
      state.selectedMsgId = messages[0].id;
      renderMessageReader(messages[0]);
    } else {
      renderEmptyMessageReader();
    }
  }

  function selectMessage(msgId) {
    state.selectedMsgId = msgId;
    const msg = MessageService.findById(msgId);
    if (!msg) return;
    if (msg.status === 'Não Lida') {
      MessageService.updateStatus(msgId, 'Em Atendimento');
      updateBadges();
    }
    renderMessages();
  }

  function renderEmptyMessageReader() {
    const reader = document.getElementById('message-reader');
    if (reader) {
      reader.innerHTML = `
        <div class="h-full min-h-[380px] flex flex-col items-center justify-center text-center text-slate-400 p-8">
          <i class="fas fa-comments text-4xl text-slate-200 mb-3"></i>
          <p class="text-sm font-semibold text-slate-600">Selecione uma mensagem ao lado</p>
          <p class="text-xs mt-1">Ou clique em "+ Nova Mensagem" para registrar um atendimento de WhatsApp/Instagram.</p>
        </div>
      `;
    }
  }

  function renderMessageReader(msg) {
    const reader = document.getElementById('message-reader');
    if (!reader) return;
    const settings = Repo.getSettings();

    reader.innerHTML = `
      <div class="space-y-5">
        <!-- Cabeçalho -->
        <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div class="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
              <span class="font-mono text-amber-700 font-bold">${UI.escapeHtml(msg.id)}</span>
              <span>•</span>
              <span>${UI.escapeHtml(msg.channel)}</span>
              <span>•</span>
              <span>${UI.escapeHtml(msg.category)}</span>
            </div>
            <h3 class="text-base font-bold font-serif text-slate-900 mt-1">${UI.escapeHtml(msg.subject)}</h3>
            <div class="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span><strong>${UI.escapeHtml(msg.senderName)}</strong></span>
              ${msg.senderPhone ? `<span><i class="fab fa-whatsapp text-emerald-600 mr-1"></i>${UI.escapeHtml(msg.senderPhone)}</span>` : ''}
              ${msg.senderEmail ? `<span><i class="fas fa-envelope text-slate-400 mr-1"></i>${UI.escapeHtml(msg.senderEmail)}</span>` : ''}
              ${msg.orderId ? `<button onclick="AdminApp.openOrderDetail('${msg.orderId}')" class="text-amber-700 underline font-mono font-bold cursor-pointer">Pedido #${UI.escapeHtml(msg.orderId)}</button>` : ''}
            </div>
          </div>

          <div class="flex items-center gap-2">
            <select onchange="AdminApp.changeMessageStatus('${msg.id}', this.value)" class="text-xs font-bold py-1.5 px-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-amber-500">
              ${MessageService.VALID_STATUSES.map(
                (s) => `<option value="${s}" ${msg.status === s ? 'selected' : ''}>${s}</option>`
              ).join('')}
            </select>
            <button onclick="AdminApp.deleteMessage('${msg.id}')" class="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs cursor-pointer" title="Excluir mensagem">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>

        <!-- Corpo da Mensagem -->
        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
          ${UI.escapeHtml(msg.body)}
          <div class="text-[10px] text-slate-400 mt-3 pt-2 border-t border-slate-200">Recebida em ${UI.formatDate(msg.createdAt)}</div>
        </div>

        <!-- Histórico de Respostas / Notas -->
        <div class="space-y-2.5">
          <h5 class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Histórico de Atendimento (${(msg.replies || []).length})</h5>
          ${
            msg.replies && msg.replies.length
              ? msg.replies
                  .map(
                    (r) => `
                  <div class="p-3.5 rounded-xl text-xs ${
                    r.channel === 'Nota Interna'
                      ? 'bg-amber-50 border border-amber-200 text-amber-950'
                      : 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                  }">
                    <div class="flex items-center justify-between text-[10px] font-bold mb-1 opacity-80">
                      <span>${UI.escapeHtml(r.author)} via ${UI.escapeHtml(r.channel)}</span>
                      <span>${UI.formatDate(r.at)}</span>
                    </div>
                    <p class="whitespace-pre-line">${UI.escapeHtml(r.text)}</p>
                  </div>
                `
                  )
                  .join('')
              : `<p class="text-xs text-slate-400 italic">Nenhuma resposta registrada ainda.</p>`
          }
        </div>

        <!-- Templates de Resposta Rápida -->
        <div class="space-y-2 pt-2 border-t border-slate-100">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">Respostas Rápidas (1 clique):</span>
          <div class="flex flex-wrap gap-1.5">
            ${window.AdminSeed.REPLY_TEMPLATES.map(
              (tpl) => `
              <button type="button" onclick="AdminApp.applyReplyTemplate('${msg.id}', '${tpl.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-[11px] font-semibold transition cursor-pointer">
                <i class="fas fa-bolt text-amber-500 mr-1"></i>${UI.escapeHtml(tpl.label)}
              </button>
            `
            ).join('')}
          </div>
        </div>

        <!-- Caixa de Resposta -->
        <div class="space-y-3">
          <textarea id="msg-reply-text" rows="3" placeholder="Escreva sua resposta ao cliente ou uma nota interna..."
                    class="w-full p-3 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500"></textarea>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onclick="AdminApp.submitMessageReply('${msg.id}', 'Nota Interna')" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
              <i class="fas fa-note-sticky mr-1"></i> Salvar Nota Interna
            </button>

            <div class="flex flex-wrap gap-2">
              ${
                msg.senderEmail
                  ? `<button type="button" onclick="AdminApp.submitMessageReply('${msg.id}', 'E-mail')" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer">
                      <i class="fas fa-envelope mr-1"></i> Responder por E-mail
                     </button>`
                  : ''
              }
              <button type="button" onclick="AdminApp.submitMessageReply('${msg.id}', 'WhatsApp')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-xs">
                <i class="fab fa-whatsapp mr-1"></i> Responder no WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function applyReplyTemplate(msgId, tplId) {
    const msg = MessageService.findById(msgId);
    const tpl = window.AdminSeed.REPLY_TEMPLATES.find((t) => t.id === tplId);
    const box = document.getElementById('msg-reply-text');
    if (msg && tpl && box) {
      box.value = tpl.text(msg, Repo.getSettings());
      box.focus();
    }
  }

  function submitMessageReply(msgId, channel) {
    const box = document.getElementById('msg-reply-text');
    const text = box?.value?.trim() || '';
    if (!text) {
      UI.showToast('Digite o texto da resposta antes de enviar.', 'warning');
      return;
    }

    try {
      const msg = MessageService.addReply(msgId, {
        text,
        channel,
        markAsAnswered: channel !== 'Nota Interna'
      });

      if (channel === 'WhatsApp') {
        const waUrl = UI.buildWhatsAppUrl(msg.senderPhone, text);
        if (waUrl) window.open(waUrl, '_blank');
        else UI.showToast('Resposta salva no histórico (telefone não informado para abrir WhatsApp).', 'info');
      } else if (channel === 'E-mail') {
        const mailUrl = UI.buildMailtoUrl(msg.senderEmail, `Re: ${msg.subject}`, text);
        if (mailUrl) window.location.href = mailUrl;
      }

      UI.showToast(channel === 'Nota Interna' ? 'Nota interna salva!' : `Resposta registrada via ${channel}!`, 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function changeMessageStatus(msgId, status) {
    try {
      MessageService.updateStatus(msgId, status);
      UI.showToast(`Mensagem marcada como "${status}".`, 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function deleteMessage(msgId) {
    if (!confirm('Deseja excluir esta mensagem permanentemente?')) return;
    MessageService.remove(msgId);
    state.selectedMsgId = null;
    UI.showToast('Mensagem excluída.', 'info');
    refreshAll();
  }

  function openNewMessageModal() {
    document.getElementById('new-message-form')?.reset();
    document.getElementById('new-message-modal')?.classList.remove('hidden');
  }

  function closeNewMessageModal() {
    document.getElementById('new-message-modal')?.classList.add('hidden');
  }

  function saveNewMessage(e) {
    e.preventDefault();
    try {
      const created = MessageService.create({
        senderName: document.getElementById('msg-sender-name').value,
        senderPhone: document.getElementById('msg-sender-phone').value,
        senderEmail: document.getElementById('msg-sender-email').value,
        channel: document.getElementById('msg-channel').value,
        category: document.getElementById('msg-category').value,
        orderId: document.getElementById('msg-order-id').value,
        subject: document.getElementById('msg-subject').value,
        body: document.getElementById('msg-body').value
      });
      closeNewMessageModal();
      state.selectedMsgId = created.id;
      UI.showToast('Atendimento/mensagem registrado com sucesso!', 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  // =========================================================================
  // 4. PRODUTOS & ESTOQUE
  // =========================================================================
  function renderProducts() {
    const products = ProductService.list({ category: state.prodCategory, search: state.prodSearch });
    const countEl = document.getElementById('products-count');
    if (countEl) countEl.textContent = `${products.length} produto(s)`;

    const tbody = document.getElementById('products-tbody');
    if (!tbody) return;

    tbody.innerHTML = products.length
      ? products
          .map(
            (p) => `
          <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
            <td class="py-3 px-4">
              <img src="${UI.escapeHtml(p.image)}" alt="${UI.escapeHtml(p.name)}" class="w-12 h-12 rounded-xl object-cover border border-slate-200">
            </td>
            <td class="py-3 px-4">
              <div class="font-bold text-slate-900">${UI.escapeHtml(p.name)}</div>
              <div class="text-[11px] text-amber-700 font-medium">${UI.escapeHtml(p.categoryName || p.category)}</div>
            </td>
            <td class="py-3 px-4 font-bold text-slate-900">${UI.formatCurrency(p.price)}</td>
            <td class="py-3 px-4">
              <div class="inline-flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                <button onclick="AdminApp.adjustStock('${p.id}', -1)" class="px-2.5 py-1 text-slate-600 hover:bg-slate-100 font-bold cursor-pointer">-</button>
                <span class="px-3 font-bold ${p.stock <= 15 ? 'text-red-600' : 'text-slate-900'}">${p.stock}</span>
                <button onclick="AdminApp.adjustStock('${p.id}', 1)" class="px-2.5 py-1 text-slate-600 hover:bg-slate-100 font-bold cursor-pointer">+</button>
              </div>
            </td>
            <td class="py-3 px-4">
              ${
                p.stock <= 0
                  ? '<span class="badge-status status-cancelado">Esgotado</span>'
                  : p.stock <= 15
                  ? '<span class="badge-status status-pendente">Estoque Baixo</span>'
                  : '<span class="badge-status status-pago">Disponível</span>'
              }
            </td>
            <td class="py-3 px-4 text-right space-x-1">
              <button onclick="AdminApp.openProductModal('${p.id}')" class="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-800 cursor-pointer" title="Editar"><i class="fas fa-pen"></i></button>
              <button onclick="AdminApp.deleteProduct('${p.id}')" class="p-1.5 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-700 hover:text-red-600 cursor-pointer" title="Excluir"><i class="fas fa-trash-alt"></i></button>
            </td>
          </tr>
        `
          )
          .join('')
      : `<tr><td colspan="6" class="py-10 text-center text-xs text-slate-400">Nenhum produto encontrado.</td></tr>`;
  }

  function adjustStock(id, delta) {
    try {
      ProductService.adjustStock(id, delta);
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function openProductModal(id = null) {
    const form = document.getElementById('product-form');
    form.reset();
    document.getElementById('prod-id').value = '';

    if (id) {
      const p = ProductService.findById(id);
      if (!p) return;
      document.getElementById('product-modal-title').textContent = 'Editar Produto';
      document.getElementById('prod-id').value = p.id;
      document.getElementById('prod-name').value = p.name;
      document.getElementById('prod-category').value = p.category || 'mel';
      document.getElementById('prod-price').value = p.price;
      document.getElementById('prod-original-price').value = p.originalPrice || '';
      document.getElementById('prod-stock').value = p.stock;
      document.getElementById('prod-image').value = p.image;
      document.getElementById('prod-badge').value = p.badge || '';
      document.getElementById('prod-description').value = p.description || '';
    } else {
      document.getElementById('product-modal-title').textContent = 'Cadastrar Novo Produto';
    }

    document.getElementById('product-modal').classList.remove('hidden');
  }

  function closeProductModal() {
    document.getElementById('product-modal')?.classList.add('hidden');
  }

  function saveProduct(e) {
    e.preventDefault();
    try {
      ProductService.save({
        id: document.getElementById('prod-id').value || null,
        name: document.getElementById('prod-name').value,
        category: document.getElementById('prod-category').value,
        price: document.getElementById('prod-price').value,
        originalPrice: document.getElementById('prod-original-price').value,
        stock: document.getElementById('prod-stock').value,
        image: document.getElementById('prod-image').value,
        badge: document.getElementById('prod-badge').value,
        description: document.getElementById('prod-description').value
      });
      closeProductModal();
      UI.showToast('Produto salvo com sucesso!', 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function deleteProduct(id) {
    const p = ProductService.findById(id);
    if (!p || !confirm(`Excluir "${p.name}" do catálogo?`)) return;
    ProductService.remove(id);
    UI.showToast('Produto excluído.', 'info');
    refreshAll();
  }

  // =========================================================================
  // 5. PDV (PONTO DE VENDA / WHATSAPP / BALCÃO)
  // =========================================================================
  function renderPOS() {
    const products = ProductService.list();
    const grid = document.getElementById('pos-grid');
    if (grid) {
      grid.innerHTML = products
        .map(
          (p) => `
        <button type="button" onclick="AdminApp.addToPOS('${p.id}')" ${p.stock <= 0 ? 'disabled' : ''}
                class="p-3 bg-white rounded-2xl border border-slate-200 hover:border-amber-500 transition text-left flex flex-col justify-between disabled:opacity-40 cursor-pointer">
          <div class="h-24 rounded-xl overflow-hidden bg-slate-100 mb-2 w-full">
            <img src="${UI.escapeHtml(p.image)}" alt="${UI.escapeHtml(p.name)}" class="w-full h-full object-cover">
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900 line-clamp-1">${UI.escapeHtml(p.name)}</div>
            <div class="flex items-center justify-between mt-1">
              <span class="text-xs font-bold text-amber-700">${UI.formatCurrency(p.price)}</span>
              <span class="text-[10px] text-slate-500">Est: ${p.stock}</span>
            </div>
          </div>
        </button>
      `
        )
        .join('');
    }
    renderPOSCart();
  }

  function addToPOS(prodId) {
    const prod = ProductService.findById(prodId);
    if (!prod || prod.stock <= 0) {
      UI.showToast('Produto sem estoque.', 'warning');
      return;
    }
    const existing = state.posCart.find((i) => String(i.id) === String(prodId));
    if (existing) {
      if (existing.quantity + 1 > prod.stock) {
        UI.showToast(`Limite de estoque: ${prod.stock} unidade(s).`, 'warning');
        return;
      }
      existing.quantity += 1;
    } else {
      state.posCart.push({
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image: prod.image,
        quantity: 1
      });
    }
    renderPOSCart();
  }

  function updatePOSQty(prodId, delta) {
    const item = state.posCart.find((i) => String(i.id) === String(prodId));
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      state.posCart = state.posCart.filter((i) => String(i.id) !== String(prodId));
    }
    renderPOSCart();
  }

  function clearPOS() {
    state.posCart = [];
    renderPOSCart();
  }

  function renderPOSCart() {
    const box = document.getElementById('pos-cart-items');
    if (!box) return;

    if (state.posCart.length === 0) {
      box.innerHTML = `<div class="py-10 text-center text-xs text-slate-400">Clique nos produtos ao lado para montar a venda.</div>`;
    } else {
      box.innerHTML = state.posCart
        .map(
          (i) => `
        <div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div class="min-w-0 pr-2">
            <div class="font-bold text-slate-900 truncate">${UI.escapeHtml(i.name)}</div>
            <div class="text-[11px] text-slate-500">${UI.formatCurrency(i.price)} un</div>
          </div>
          <div class="flex items-center gap-2">
            <div class="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
              <button onclick="AdminApp.updatePOSQty('${i.id}', -1)" class="px-2 py-0.5 hover:bg-slate-100 font-bold cursor-pointer">-</button>
              <span class="px-2 font-bold text-[11px]">${i.quantity}</span>
              <button onclick="AdminApp.updatePOSQty('${i.id}', 1)" class="px-2 py-0.5 hover:bg-slate-100 font-bold cursor-pointer">+</button>
            </div>
            <span class="font-bold text-slate-900 w-16 text-right">${UI.formatCurrency(i.price * i.quantity)}</span>
          </div>
        </div>
      `
        )
        .join('');
    }

    const subtotal = state.posCart.reduce((s, i) => s + i.price * i.quantity, 0);
    const discount = parseFloat(document.getElementById('pos-discount')?.value) || 0;
    const total = Math.max(0, subtotal - discount);
    document.getElementById('pos-total').textContent = UI.formatCurrency(total);
  }

  function finishPOSSale() {
    try {
      const discount = parseFloat(document.getElementById('pos-discount').value) || 0;
      const order = OrderService.create({
        customer: {
          name: document.getElementById('pos-customer-name').value,
          phone: document.getElementById('pos-customer-phone').value
        },
        items: state.posCart,
        paymentMethod: document.getElementById('pos-payment').value,
        channel: document.getElementById('pos-channel').value,
        status: document.getElementById('pos-status').value,
        discount,
        notes: document.getElementById('pos-notes').value
      });

      state.posCart = [];
      document.getElementById('pos-customer-name').value = '';
      document.getElementById('pos-customer-phone').value = '';
      document.getElementById('pos-discount').value = '0';
      document.getElementById('pos-notes').value = '';

      UI.showToast(`Venda #${order.id} registrada e estoque atualizado!`, 'success');
      refreshAll();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  // =========================================================================
  // 6. CLIENTES (CRM CONSOLIDADO)
  // =========================================================================
  function renderClients() {
    const clients = ClientService.list({ search: state.clientSearch });
    const countEl = document.getElementById('clients-count');
    if (countEl) countEl.textContent = `${clients.length} cliente(s) único(s)`;

    const tbody = document.getElementById('clients-tbody');
    if (!tbody) return;

    tbody.innerHTML = clients.length
      ? clients
          .map(
            (c) => `
          <tr class="border-b border-slate-100 hover:bg-slate-50 text-xs">
            <td class="py-3 px-4 font-bold text-slate-900">${UI.escapeHtml(c.name)}</td>
            <td class="py-3 px-4 text-slate-600">
              <div>${UI.escapeHtml(c.phone || '-')}</div>
              <div class="text-[11px] text-slate-400">${UI.escapeHtml(c.email || '')}</div>
            </td>
            <td class="py-3 px-4 text-slate-600">${UI.escapeHtml(c.city)}</td>
            <td class="py-3 px-4 text-center font-bold text-slate-800">${c.ordersCount}</td>
            <td class="py-3 px-4 text-center font-bold text-slate-800">${c.messagesCount}</td>
            <td class="py-3 px-4 font-bold text-emerald-700">${UI.formatCurrency(c.totalSpent)}</td>
            <td class="py-3 px-4 text-right">
              ${
                c.phone
                  ? `<a href="${UI.buildWhatsAppUrl(c.phone, `Olá ${c.name}! 🐝 Tudo bem? Aqui é da Abelha da Amazônia.`)}" target="_blank"
                       class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px]">
                      <i class="fab fa-whatsapp"></i> WhatsApp
                    </a>`
                  : '<span class="text-slate-300">—</span>'
              }
            </td>
          </tr>
        `
          )
          .join('')
      : `<tr><td colspan="7" class="py-10 text-center text-xs text-slate-400">Nenhum cliente encontrado.</td></tr>`;
  }

  // =========================================================================
  // 7. CONFIGURAÇÕES & BACKUP
  // =========================================================================
  function loadSettingsForm() {
    const s = Repo.getSettings();
    const map = {
      'set-company': s.companyName,
      'set-store-url': s.storeUrl,
      'set-phone': s.phone,
      'set-email': s.email,
      'set-instagram': s.instagram,
      'set-pix-key': s.pixKey,
      'set-pix-name': s.pixName,
      'set-address': s.address
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    });

    const storeLink = document.getElementById('sidebar-store-link');
    if (storeLink && s.storeUrl) storeLink.href = s.storeUrl;
  }

  function saveSettings(e) {
    e.preventDefault();
    try {
      Repo.saveSettings({
        companyName: document.getElementById('set-company').value.trim(),
        storeUrl: document.getElementById('set-store-url').value.trim(),
        phone: document.getElementById('set-phone').value.trim(),
        email: document.getElementById('set-email').value.trim(),
        instagram: document.getElementById('set-instagram').value.trim(),
        pixKey: document.getElementById('set-pix-key').value.trim(),
        pixName: document.getElementById('set-pix-name').value.trim(),
        address: document.getElementById('set-address').value.trim()
      });
      loadSettingsForm();
      UI.showToast('Configurações salvas com sucesso!', 'success');
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  function updateAdminPassword(e) {
    e.preventDefault();
    const res = Auth.updatePassword(
      document.getElementById('pwd-current').value,
      document.getElementById('pwd-new').value
    );
    if (res.success) {
      UI.showToast(res.message, 'success');
      document.getElementById('pwd-current').value = '';
      document.getElementById('pwd-new').value = '';
    } else {
      UI.showToast(res.message, 'error');
    }
  }

  function exportBackup() {
    const payload = Repo.exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abelha-amazonia-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    UI.showToast('Backup JSON exportado!', 'success');
  }

  function handleBackupImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        Repo.importBackup(parsed);
        loadSettingsForm();
        refreshAll();
        UI.showToast('Backup importado e restaurado com sucesso!', 'success');
      } catch (err) {
        UI.showToast(`Erro ao importar backup: ${err.message}`, 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  function resetDemoData() {
    if (!confirm('Restaurar produtos, pedidos e mensagens iniciais de exemplo?')) return;
    Repo.resetToDefaults();
    state.selectedMsgId = null;
    loadSettingsForm();
    refreshAll();
    UI.showToast('Dados iniciais restaurados.', 'info');
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    switchTab,
    toggleMobileSidebar,
    filterOrders,
    changeOrderStatus,
    openOrderDetail,
    closeOrderDetail,
    saveOrderTracking,
    notifyOrderWhatsApp,
    printOrderReceipt,
    deleteOrder,
    filterMessages,
    openMessageInTab,
    selectMessage,
    applyReplyTemplate,
    submitMessageReply,
    changeMessageStatus,
    deleteMessage,
    openNewMessageModal,
    closeNewMessageModal,
    saveNewMessage,
    adjustStock,
    openProductModal,
    closeProductModal,
    saveProduct,
    deleteProduct,
    addToPOS,
    updatePOSQty,
    clearPOS,
    renderPOSCart,
    finishPOSSale,
    saveSettings,
    updateAdminPassword,
    exportBackup,
    resetDemoData
  };
})();
