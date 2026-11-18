# 🔒 Painel Administrativo — Abelha da Amazônia

Repositório dedicado exclusivamente à **gestão administrativa** da **Abelha da Amazônia** (separado da loja pública [Abelha-Da-Amazonia](https://github.com/Bergamin1234/Abelha-Da-Amazonia)).

---

## 🌟 Módulos Inclusos

- **📊 Visão Geral Executiva**: KPIs em tempo real (faturamento confirmado, valores pendentes, pedidos, mensagens não lidas, ticket médio, estoque em alerta) e pipeline visual de pedidos por status.
- **📦 Pedidos & Gestão de Vendas**: Filtros por status, busca por ID/cliente/rastreio, alteração rápida de status, cadastro de **código de rastreio dos Correios**, impressão de **Recibo / Etiqueta de Envio** e notificação direta via **WhatsApp**.
- **💬 Central de Mensagens & Atendimento**: Caixa de entrada dedicada para mensagens de clientes (Instagram, WhatsApp, Site, E-mail) com filtros por status e categoria, histórico de respostas e notas internas, **templates de resposta rápida (1 clique)** e disparo direto por WhatsApp ou E-mail.
- **🍯 Catálogo & Estoque**: Cadastro, edição, exclusão e ajuste rápido (`+` / `-`) de estoque com alerta visual.
- **🧾 Ponto de Venda (PDV)**: Registro rápido de vendas presenciais, WhatsApp ou Instagram com desconto e baixa automática no estoque.
- **👥 Base de Clientes (CRM)**: Visão consolidada automática de clientes a partir dos pedidos e mensagens, com total gasto e atalho direto para WhatsApp.
- **⚙️ Configurações, Segurança & Backup**: Dados comerciais, chave Pix, troca de senha administrativa, **Exportação e Importação de Backup JSON**.

---

## 🏗️ Arquitetura em Camadas (SOLID)

```
abelha-da-amazonia-admin/
├── index.html                 # Interface principal do painel administrativo
├── login.html                 # Tela de autenticação dedicada
├── server.js                  # Servidor HTTP local nativo (porta 3001)
├── package.json               # Script npm start
├── start.bat                  # Inicializador rápido no Windows
├── vercel.json                # Configuração de deploy estático + cabeçalhos de segurança (noindex)
└── assets/
    ├── css/admin.css          # Estilos do painel + layout de impressão de etiquetas/recibos
    ├── img/                   # Identidade visual oficial e fotos reais dos produtos
    └── js/
        ├── seed.js            # Dados iniciais e templates de atendimento
        ├── repository.js      # Camada de acesso a dados (Repository Pattern + Backup/Restore)
        ├── auth.js            # Autenticação, sessão e guarda de rota
        ├── services.js        # Regras de negócio (Order, Message, Product, Client, Analytics)
        ├── ui.js              # Formatadores, badges, toasts e links WhatsApp/E-mail
        └── app.js             # Controlador da interface e eventos
```

---

## 🚀 Como Executar Localmente

O painel roda por padrão na **porta `3001`** para operar em paralelo com a loja pública (porta `3000`):

```powershell
npm start
# ou
node server.js
```

Acesse: **http://localhost:3001**

---

## 🔑 Credenciais Iniciais Padrão

| Campo | Valor |
| :--- | :--- |
| **Usuário** | `admin` |
| **Senha** | `admin123` |

*(Altere a senha na aba **Configurações** após o primeiro acesso.)*

---

## 🔗 Projeto Relacionado

- **Loja Pública:** [https://abelha-da-amazonia.vercel.app/](https://abelha-da-amazonia.vercel.app/)
- **Repositório da Loja:** [Bergamin1234/Abelha-Da-Amazonia](https://github.com/Bergamin1234/Abelha-Da-Amazonia)
