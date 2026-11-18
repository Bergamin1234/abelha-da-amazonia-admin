/**
 * Abelha da Amazônia Admin — Dados Iniciais (Seed)
 * Mantém a camada de dados padrão separada das regras de negócio e da UI.
 */

window.AdminSeed = (() => {
  'use strict';

  const DEFAULT_SETTINGS = {
    companyName: 'Abelha da Amazônia',
    storeUrl: 'https://abelha-da-amazonia.vercel.app/',
    phone: '(69) 9361-4393',
    whatsapp: '5569993614393',
    instagram: 'https://www.instagram.com/abelhadaamazonia/',
    email: 'paulocbergamin@hotmail.com',
    address: 'Rua Abnatal Bentes de Lima, 687 - Porto Velho - RO',
    pixKey: 'paulocbergamin@hotmail.com',
    pixName: 'Paulo Cesar Bergamin - Abelha da Amazonia',
    freeShippingThreshold: 200.0
  };

  const DEFAULT_PRODUCTS = [
    {
      id: 'prod-1',
      name: 'Favo de Mel Puro da Amazônia',
      category: 'favos',
      categoryName: 'Favos Naturais',
      price: 45.0,
      originalPrice: 52.0,
      stock: 28,
      image: 'assets/img/products/mel-favo-real.jpg',
      badge: 'Mais Vendido',
      description: 'Puro mel colhido direto do favo natural no apiário amazônico.'
    },
    {
      id: 'prod-2',
      name: 'Mel Silvestre da Floresta 1kg',
      category: 'mel',
      categoryName: 'Mel Puro',
      price: 65.0,
      originalPrice: 75.0,
      stock: 45,
      image: 'assets/img/products/mel-pote-1kg.jpg',
      badge: 'Destaque',
      description: 'Mel 100% puro e cru de floradas silvestres nativas da Amazônia.'
    },
    {
      id: 'prod-3',
      name: 'Mel de Flores Silvestres 480g',
      category: 'mel',
      categoryName: 'Mel Puro',
      price: 35.0,
      originalPrice: 40.0,
      stock: 36,
      image: 'assets/img/products/mel-pote-480g.jpg',
      badge: null,
      description: 'Mel puro com coloração dourada intensa extraído artesanalmente.'
    },
    {
      id: 'prod-4',
      name: 'Extrato de Própolis Verde Amazônica 30ml',
      category: 'propolis',
      categoryName: 'Extratos & Própolis',
      price: 28.0,
      originalPrice: 32.0,
      stock: 50,
      image: 'assets/img/products/propolis-verde-frasco.jpg',
      badge: 'Imunidade',
      description: 'Extrato de alta concentração de própolis verde da flora amazônica.'
    },
    {
      id: 'prod-5',
      name: 'Extrato de Própolis Tradicional Concentrado',
      category: 'propolis',
      categoryName: 'Extratos & Própolis',
      price: 25.0,
      originalPrice: 28.0,
      stock: 40,
      image: 'assets/img/products/extrato-propolis-mesa.jpg',
      badge: null,
      description: 'Fórmula tradicional das matas amazônicas para uso diário.'
    },
    {
      id: 'prod-6',
      name: 'Super Combo Imunidade: Mel + Própolis',
      category: 'kits',
      categoryName: 'Kits Especiais',
      price: 85.0,
      originalPrice: 105.0,
      stock: 20,
      image: 'assets/img/products/combo-produtos.jpg',
      badge: 'Economia Especial',
      description: 'Kit campeão: Mel Puro Silvestre + Extrato de Própolis Verde Concentrado.'
    },
    {
      id: 'prod-7',
      name: 'Mel no Caixilho Rústico do Apiário',
      category: 'favos',
      categoryName: 'Favos Naturais',
      price: 95.0,
      originalPrice: 110.0,
      stock: 12,
      image: 'assets/img/products/mel-caixilho-apiario.jpg',
      badge: 'Exclusivo',
      description: 'Caixilho inteiro com favo 100% operculado pelas abelhas direto da colmeia.'
    },
    {
      id: 'prod-8',
      name: 'Favo de Mel em Embalagem Especial para Presente',
      category: 'favos',
      categoryName: 'Favos Naturais',
      price: 55.0,
      originalPrice: 65.0,
      stock: 8,
      image: 'assets/img/products/favo-caixa.jpg',
      badge: 'Presenteável',
      description: 'Pedaço nobre de favo de mel selecionado em embalagem rígida higiênica.'
    }
  ];

  const DEFAULT_ORDERS = [
    {
      id: 'ABZ-2026-1042',
      channel: 'Loja Online',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
      customer: {
        name: 'Mariana Albuquerque',
        email: 'mariana.albuquerque@email.com',
        phone: '(69) 99234-5678',
        cpf: '123.456.789-00',
        address: {
          cep: '76801-000',
          street: 'Av. Sete de Setembro',
          number: '1420',
          complement: 'Apt 302',
          neighborhood: 'Centro',
          city: 'Porto Velho',
          state: 'RO'
        }
      },
      items: [
        { id: 'prod-2', name: 'Mel Silvestre da Floresta 1kg', price: 65.0, quantity: 2, image: 'assets/img/products/mel-pote-1kg.jpg' },
        { id: 'prod-4', name: 'Extrato de Própolis Verde Amazônica 30ml', price: 28.0, quantity: 1, image: 'assets/img/products/propolis-verde-frasco.jpg' }
      ],
      subtotal: 158.0,
      discount: 0.0,
      shipping: 15.0,
      shippingMethod: 'SEDEX Expresso',
      total: 173.0,
      paymentMethod: 'pix',
      paymentStatus: 'Pago',
      status: 'Enviado',
      trackingCode: 'RO982347123BR',
      notes: 'Entregar no período da tarde.'
    },
    {
      id: 'ABZ-2026-1043',
      channel: 'Loja Online',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
      customer: {
        name: 'Carlos Eduardo Silva',
        email: 'carlos.silva@email.com',
        phone: '(11) 98765-4321',
        cpf: '987.654.321-11',
        address: {
          cep: '01310-100',
          street: 'Avenida Paulista',
          number: '1000',
          complement: 'Conj 51',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP'
        }
      },
      items: [
        { id: 'prod-6', name: 'Super Combo Imunidade: Mel + Própolis', price: 85.0, quantity: 1, image: 'assets/img/products/combo-produtos.jpg' },
        { id: 'prod-1', name: 'Favo de Mel Puro da Amazônia', price: 45.0, quantity: 1, image: 'assets/img/products/mel-favo-real.jpg' }
      ],
      subtotal: 130.0,
      discount: 13.0,
      coupon: 'AMAZONIA10',
      shipping: 26.5,
      shippingMethod: 'PAC Econômico',
      total: 143.5,
      paymentMethod: 'cartao',
      paymentStatus: 'Pago',
      status: 'Em Separação',
      trackingCode: '',
      notes: 'Embalar favo com proteção extra para viagem.'
    },
    {
      id: 'ABZ-2026-1044',
      channel: 'WhatsApp',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      customer: {
        name: 'Fernanda Oliveira',
        email: 'fernanda.oliveira@email.com',
        phone: '(69) 99112-8844',
        cpf: '321.654.987-09',
        address: {
          cep: '76820-226',
          street: 'Rua Pinheiro Machado',
          number: '850',
          complement: 'Casa',
          neighborhood: 'Olaria',
          city: 'Porto Velho',
          state: 'RO'
        }
      },
      items: [
        { id: 'prod-7', name: 'Mel no Caixilho Rústico do Apiário', price: 95.0, quantity: 1, image: 'assets/img/products/mel-caixilho-apiario.jpg' }
      ],
      subtotal: 95.0,
      discount: 4.75,
      shipping: 0.0,
      shippingMethod: 'Retirada em Porto Velho',
      total: 90.25,
      paymentMethod: 'pix',
      paymentStatus: 'Aguardando Pagamento',
      status: 'Pendente',
      trackingCode: '',
      notes: 'Cliente vai retirar hoje às 17h.'
    }
  ];

  const DEFAULT_MESSAGES = [
    {
      id: 'MSG-2026-001',
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      channel: 'Instagram',
      category: 'Atacado / Revenda',
      senderName: 'Empório Verde Manaus',
      senderEmail: 'compras@emporioverde.com.br',
      senderPhone: '(92) 99412-3300',
      subject: 'Cotação para revenda de Mel 1kg e Própolis Verde',
      body: 'Olá! Vi o perfil @abelhadaamazonia no Instagram e gostamos muito da qualidade. Trabalhamos com produtos naturais em Manaus e gostaríamos de saber a tabela de atacado para 30 potes de 1kg e 40 frascos de própolis verde.',
      status: 'Não Lida',
      orderId: '',
      replies: []
    },
    {
      id: 'MSG-2026-002',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      channel: 'Site / Contato',
      category: 'Pedido',
      senderName: 'Carlos Eduardo Silva',
      senderEmail: 'carlos.silva@email.com',
      senderPhone: '(11) 98765-4321',
      subject: 'Previsão de postagem do pedido #ABZ-2026-1043',
      body: 'Boa tarde! Fiz a compra do Super Combo + Favo de Mel hoje cedo. Sabem me informar quando será postado nos Correios para São Paulo?',
      status: 'Em Atendimento',
      orderId: 'ABZ-2026-1043',
      replies: [
        {
          at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
          author: 'Admin',
          channel: 'Nota Interna',
          text: 'Pedido já separado com embalagem reforçada, aguardando coleta dos Correios amanhã às 09h.'
        }
      ]
    },
    {
      id: 'MSG-2026-003',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      channel: 'WhatsApp',
      category: 'Dúvida',
      senderName: 'Juliana Costa',
      senderEmail: 'juliana.costa@email.com',
      senderPhone: '(69) 99881-2020',
      subject: 'O mel de vocês é 100% puro sem açúcar?',
      body: 'Oi! Queria presentear meus pais com o favo de mel na caixinha. Ele vem direto do apiário sem adição de açúcar ou xarope?',
      status: 'Respondida',
      orderId: '',
      replies: [
        {
          at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          author: 'Admin',
          channel: 'WhatsApp',
          text: 'Olá Juliana! Sim, 100% puro, cru e direto do nosso apiário em Porto Velho, sem nenhum aditivo ou açúcar. Temos a embalagem especial para presente disponível!'
        }
      ]
    }
  ];

  const REPLY_TEMPLATES = [
    {
      id: 'tpl-confirm-stock',
      label: 'Confirmar Estoque',
      text: (msg) =>
        `Olá ${msg.senderName}! 🐝 Aqui é da Abelha da Amazônia. Confirmamos que temos o produto fresquinho em estoque direto do nosso apiário! Você pode finalizar pelo site https://abelha-da-amazonia.vercel.app/ ou fechar direto por aqui.`
    },
    {
      id: 'tpl-tracking',
      label: 'Informar Envio / Rastreio',
      text: (msg) =>
        `Olá ${msg.senderName}! 🐝 Seu pedido ${msg.orderId ? '#' + msg.orderId : ''} já foi preparado com embalagem reforçada e segue para envio. Assim que os Correios liberarem o rastreio, enviamos o código por aqui!`
    },
    {
      id: 'tpl-pix',
      label: 'Enviar Chave Pix (5% OFF)',
      text: (msg, settings) =>
        `Olá ${msg.senderName}! Segue nossa chave Pix oficial (com 5% de desconto): ${settings.pixKey} (${settings.pixName}). Assim que concluir, pode nos enviar o comprovante por aqui para agilizar a separação! 🍯`
    },
    {
      id: 'tpl-wholesale',
      label: 'Atendimento Atacado',
      text: (msg) =>
        `Olá ${msg.senderName}! Que alegria receber seu contato! 🐝 Trabalhamos com condições especiais para revenda e empórios a partir de 20 unidades. Posso te enviar nossa tabela de atacado atualizada agora mesmo.`
    }
  ];

  return {
    DEFAULT_SETTINGS,
    DEFAULT_PRODUCTS,
    DEFAULT_ORDERS,
    DEFAULT_MESSAGES,
    REPLY_TEMPLATES
  };
})();
