/**
 * Abelha da Amazônia Admin — Camada de Regras de Negócio (Services)
 * Separa validações, cálculos e fluxos de domínio da interface e do armazenamento.
 */

window.AdminServices = (() => {
  'use strict';

  const Repo = window.AdminRepository;

  // =========================================================================
  // 1. PRODUCT SERVICE (Catálogo e Estoque)
  // =========================================================================
  const ProductService = {
    list({ category = 'all', search = '' } = {}) {
      let items = Repo.getProducts();
      if (category !== 'all') {
        items = items.filter((p) => p.category === category);
      }
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q)) ||
            (p.categoryName && p.categoryName.toLowerCase().includes(q))
        );
      }
      return items;
    },

    findById(id) {
      return Repo.getProducts().find((p) => String(p.id) === String(id)) || null;
    },

    save(data) {
      if (!data.name || !data.name.trim()) throw new Error('Informe o nome do produto.');
      const price = Number(data.price);
      const stock = parseInt(data.stock, 10);
      if (Number.isNaN(price) || price < 0) throw new Error('Preço inválido.');
      if (Number.isNaN(stock) || stock < 0) throw new Error('Quantidade de estoque inválida.');

      const categoryNames = {
        mel: 'Mel Puro',
        propolis: 'Extratos & Própolis',
        favos: 'Favos Naturais',
        kits: 'Kits Especiais'
      };

      const products = Repo.getProducts();
      const normalized = {
        name: data.name.trim(),
        category: data.category || 'mel',
        categoryName: categoryNames[data.category] || 'Natural',
        price,
        originalPrice: data.originalPrice ? Number(data.originalPrice) : null,
        stock,
        image: (data.image || '').trim() || 'assets/img/products/mel-pote-1kg.jpg',
        badge: (data.badge || '').trim() || null,
        description: (data.description || '').trim()
      };

      if (data.id) {
        const idx = products.findIndex((p) => String(p.id) === String(data.id));
        if (idx === -1) throw new Error('Produto não encontrado para edição.');
        products[idx] = { ...products[idx], ...normalized };
      } else {
        products.unshift({
          id: 'prod-' + Date.now(),
          ...normalized
        });
      }

      Repo.saveProducts(products);
      return true;
    },

    adjustStock(productId, delta) {
      const products = Repo.getProducts();
      const prod = products.find((p) => String(p.id) === String(productId));
      if (!prod) throw new Error('Produto não encontrado.');
      prod.stock = Math.max(0, (Number(prod.stock) || 0) + delta);
      Repo.saveProducts(products);
      return prod;
    },

    deductStockForItems(items) {
      const products = Repo.getProducts();
      for (const item of items) {
        const prod = products.find((p) => String(p.id) === String(item.id));
        if (prod) {
          prod.stock = Math.max(0, (Number(prod.stock) || 0) - Number(item.quantity || 0));
        }
      }
      Repo.saveProducts(products);
    },

    remove(productId) {
      const products = Repo.getProducts().filter((p) => String(p.id) !== String(productId));
      Repo.saveProducts(products);
      return true;
    }
  };

  // =========================================================================
  // 2. ORDER SERVICE (Pedidos e Vendas)
  // =========================================================================
  const OrderService = {
    VALID_STATUSES: ['Pendente', 'Pago', 'Em Separação', 'Enviado', 'Entregue', 'Cancelado'],

    list({ status = 'all', search = '' } = {}) {
      let orders = Repo.getOrders();
      if (status !== 'all') {
        orders = orders.filter((o) => o.status === status);
      }
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        orders = orders.filter(
          (o) =>
            String(o.id).toLowerCase().includes(q) ||
            (o.customer?.name || '').toLowerCase().includes(q) ||
            (o.customer?.phone || '').toLowerCase().includes(q) ||
            (o.customer?.email || '').toLowerCase().includes(q) ||
            (o.trackingCode || '').toLowerCase().includes(q)
        );
      }
      return orders;
    },

    findById(id) {
      return Repo.getOrders().find((o) => String(o.id) === String(id)) || null;
    },

    create({ customer, items, paymentMethod, shipping = 0, discount = 0, shippingMethod = 'Retirada Balcão', channel = 'PDV Balcão', status = 'Entregue', notes = '' }) {
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Adicione pelo menos um produto para registrar a venda.');
      }

      const subtotal = items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0);
      const total = Math.max(0, subtotal - Number(discount || 0) + Number(shipping || 0));
      const prefix = channel === 'PDV Balcão' ? 'PDV' : 'ABZ';
      const orderId = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      const newOrder = {
        id: orderId,
        channel,
        createdAt: new Date().toISOString(),
        customer: {
          name: (customer?.name || '').trim() || 'Cliente Balcão',
          email: (customer?.email || '').trim(),
          phone: (customer?.phone || '').trim(),
          cpf: (customer?.cpf || '').trim(),
          address: customer?.address || {
            street: channel === 'PDV Balcão' ? 'Retirada Presencial / Balcão' : 'A confirmar',
            number: '',
            complement: '',
            neighborhood: '',
            city: 'Porto Velho',
            state: 'RO',
            cep: ''
          }
        },
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: Number(i.price),
          quantity: Number(i.quantity),
          image: i.image
        })),
        subtotal,
        discount: Number(discount || 0),
        shipping: Number(shipping || 0),
        shippingMethod,
        total,
        paymentMethod: paymentMethod || 'pix',
        paymentStatus: ['Pago', 'Em Separação', 'Enviado', 'Entregue'].includes(status) ? 'Pago' : 'Aguardando Pagamento',
        status,
        trackingCode: '',
        notes: (notes || '').trim()
      };

      const orders = Repo.getOrders();
      orders.unshift(newOrder);
      Repo.saveOrders(orders);
      ProductService.deductStockForItems(newOrder.items);
      return newOrder;
    },

    updateStatus(orderId, newStatus) {
      if (!this.VALID_STATUSES.includes(newStatus)) {
        throw new Error('Status de pedido inválido.');
      }
      const orders = Repo.getOrders();
      const order = orders.find((o) => String(o.id) === String(orderId));
      if (!order) throw new Error('Pedido não encontrado.');

      order.status = newStatus;
      if (['Pago', 'Em Separação', 'Enviado', 'Entregue'].includes(newStatus)) {
        order.paymentStatus = 'Pago';
      } else if (newStatus === 'Cancelado') {
        order.paymentStatus = 'Cancelado';
      } else {
        order.paymentStatus = 'Aguardando Pagamento';
      }
      Repo.saveOrders(orders);
      return order;
    },

    updateTrackingAndNotes(orderId, { trackingCode, notes }) {
      const orders = Repo.getOrders();
      const order = orders.find((o) => String(o.id) === String(orderId));
      if (!order) throw new Error('Pedido não encontrado.');
      if (trackingCode !== undefined) order.trackingCode = String(trackingCode).trim().toUpperCase();
      if (notes !== undefined) order.notes = String(notes).trim();
      Repo.saveOrders(orders);
      return order;
    },

    remove(orderId) {
      const orders = Repo.getOrders().filter((o) => String(o.id) !== String(orderId));
      Repo.saveOrders(orders);
      return true;
    }
  };

  // =========================================================================
  // 3. MESSAGE SERVICE (Central de Mensagens & Atendimento)
  // =========================================================================
  const MessageService = {
    VALID_STATUSES: ['Não Lida', 'Em Atendimento', 'Respondida', 'Arquivada'],

    list({ status = 'all', category = 'all', search = '' } = {}) {
      let messages = Repo.getMessages();
      if (status !== 'all') {
        messages = messages.filter((m) => m.status === status);
      }
      if (category !== 'all') {
        messages = messages.filter((m) => m.category === category);
      }
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        messages = messages.filter(
          (m) =>
            (m.senderName || '').toLowerCase().includes(q) ||
            (m.senderEmail || '').toLowerCase().includes(q) ||
            (m.senderPhone || '').toLowerCase().includes(q) ||
            (m.subject || '').toLowerCase().includes(q) ||
            (m.body || '').toLowerCase().includes(q) ||
            (m.orderId || '').toLowerCase().includes(q)
        );
      }
      return messages;
    },

    findById(id) {
      return Repo.getMessages().find((m) => String(m.id) === String(id)) || null;
    },

    countUnread() {
      return Repo.getMessages().filter((m) => m.status === 'Não Lida').length;
    },

    create({ senderName, senderEmail, senderPhone, channel, category, subject, body, orderId }) {
      if (!senderName || !senderName.trim()) throw new Error('Informe o nome do remetente.');
      if (!body || !body.trim()) throw new Error('Digite o conteúdo da mensagem.');

      const messages = Repo.getMessages();
      const newMsg = {
        id: `MSG-2026-${String(messages.length + 1).padStart(3, '0')}`,
        createdAt: new Date().toISOString(),
        channel: channel || 'WhatsApp',
        category: category || 'Dúvida',
        senderName: senderName.trim(),
        senderEmail: (senderEmail || '').trim(),
        senderPhone: (senderPhone || '').trim(),
        subject: (subject || '').trim() || 'Contato de Cliente',
        body: body.trim(),
        status: 'Não Lida',
        orderId: (orderId || '').trim().toUpperCase(),
        replies: []
      };

      messages.unshift(newMsg);
      Repo.saveMessages(messages);
      return newMsg;
    },

    updateStatus(msgId, newStatus) {
      if (!this.VALID_STATUSES.includes(newStatus)) throw new Error('Status inválido.');
      const messages = Repo.getMessages();
      const msg = messages.find((m) => String(m.id) === String(msgId));
      if (!msg) throw new Error('Mensagem não encontrada.');
      msg.status = newStatus;
      Repo.saveMessages(messages);
      return msg;
    },

    addReply(msgId, { text, channel = 'WhatsApp', markAsAnswered = true }) {
      if (!text || !text.trim()) throw new Error('Digite uma resposta ou nota interna.');
      const messages = Repo.getMessages();
      const msg = messages.find((m) => String(m.id) === String(msgId));
      if (!msg) throw new Error('Mensagem não encontrada.');

      if (!Array.isArray(msg.replies)) msg.replies = [];
      msg.replies.push({
        at: new Date().toISOString(),
        author: window.AdminAuth.getSession()?.name || 'Admin',
        channel,
        text: text.trim()
      });

      if (markAsAnswered && channel !== 'Nota Interna') {
        msg.status = 'Respondida';
      } else if (msg.status === 'Não Lida') {
        msg.status = 'Em Atendimento';
      }

      Repo.saveMessages(messages);
      return msg;
    },

    remove(msgId) {
      const messages = Repo.getMessages().filter((m) => String(m.id) !== String(msgId));
      Repo.saveMessages(messages);
      return true;
    }
  };

  // =========================================================================
  // 4. CLIENT SERVICE (Visão Consolidada CRM)
  // =========================================================================
  const ClientService = {
    list({ search = '' } = {}) {
      const orders = Repo.getOrders();
      const messages = Repo.getMessages();
      const map = new Map();

      const getKey = (name, phone, email) => {
        const cleanPhone = (phone || '').replace(/\D/g, '');
        if (cleanPhone.length >= 8) return cleanPhone;
        if (email) return email.toLowerCase().trim();
        return (name || 'cliente').toLowerCase().trim();
      };

      for (const order of orders) {
        const c = order.customer || {};
        const key = getKey(c.name, c.phone, c.email);
        if (!map.has(key)) {
          map.set(key, {
            name: c.name || 'Cliente Balcão',
            phone: c.phone || '',
            email: c.email || '',
            city: c.address?.city ? `${c.address.city} - ${c.address.state || ''}` : 'Porto Velho - RO',
            ordersCount: 0,
            messagesCount: 0,
            totalSpent: 0,
            lastInteraction: order.createdAt
          });
        }
        const entry = map.get(key);
        entry.ordersCount += 1;
        if (order.status !== 'Cancelado') {
          entry.totalSpent += Number(order.total || 0);
        }
        if (new Date(order.createdAt) > new Date(entry.lastInteraction)) {
          entry.lastInteraction = order.createdAt;
        }
      }

      for (const msg of messages) {
        const key = getKey(msg.senderName, msg.senderPhone, msg.senderEmail);
        if (!map.has(key)) {
          map.set(key, {
            name: msg.senderName,
            phone: msg.senderPhone || '',
            email: msg.senderEmail || '',
            city: msg.channel || 'Contato',
            ordersCount: 0,
            messagesCount: 0,
            totalSpent: 0,
            lastInteraction: msg.createdAt
          });
        }
        const entry = map.get(key);
        entry.messagesCount += 1;
        if (new Date(msg.createdAt) > new Date(entry.lastInteraction)) {
          entry.lastInteraction = msg.createdAt;
        }
      }

      let clients = Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        clients = clients.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q)
        );
      }
      return clients;
    }
  };

  // =========================================================================
  // 5. ANALYTICS SERVICE (Métricas e Dashboard)
  // =========================================================================
  const AnalyticsService = {
    getSummary() {
      const orders = Repo.getOrders();
      const products = Repo.getProducts();
      const messages = Repo.getMessages();

      const paidStatuses = ['Pago', 'Em Separação', 'Enviado', 'Entregue'];
      const confirmedOrders = orders.filter((o) => paidStatuses.includes(o.status));
      const pendingOrders = orders.filter((o) => o.status === 'Pendente');

      const totalRevenue = confirmedOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
      const pendingRevenue = pendingOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
      const avgTicket = confirmedOrders.length > 0 ? totalRevenue / confirmedOrders.length : 0;
      const lowStockCount = products.filter((p) => Number(p.stock) <= 15).length;
      const unreadMessages = messages.filter((m) => m.status === 'Não Lida').length;

      const byStatus = {
        Pendente: orders.filter((o) => o.status === 'Pendente').length,
        Pago: orders.filter((o) => o.status === 'Pago').length,
        'Em Separação': orders.filter((o) => o.status === 'Em Separação').length,
        Enviado: orders.filter((o) => o.status === 'Enviado').length,
        Entregue: orders.filter((o) => o.status === 'Entregue').length,
        Cancelado: orders.filter((o) => o.status === 'Cancelado').length
      };

      return {
        totalRevenue,
        pendingRevenue,
        totalOrders: orders.length,
        pendingOrdersCount: pendingOrders.length,
        avgTicket,
        lowStockCount,
        unreadMessages,
        totalMessages: messages.length,
        byStatus
      };
    }
  };

  return {
    ProductService,
    OrderService,
    MessageService,
    ClientService,
    AnalyticsService
  };
})();
