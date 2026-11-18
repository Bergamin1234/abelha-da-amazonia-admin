# Changelog — Painel Administrativo Abelha da Amazônia

Todas as alterações relevantes deste projeto seguem [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e [Versionamento Semântico (SemVer)](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-11-18

### Adicionado
- **Arquitetura em Camadas (SOLID):** separação entre dados iniciais (`seed.js`), acesso a dados (`repository.js`), autenticação (`auth.js`), serviços de domínio (`services.js`), utilitários de interface (`ui.js`) e controlador (`app.js`).
- **Autenticação Exclusiva (`login.html`):** tela de login dedicada com guarda de rota, opção "Manter conectado (7 dias)" e troca de senha segura.
- **Dashboard Executivo:** KPIs de faturamento confirmado, valores pendentes, total de pedidos, mensagens não lidas, ticket médio, alertas de estoque e pipeline visual por status.
- **Gestão de Pedidos & Vendas:** filtros por status, busca avançada, edição de código de rastreio dos Correios, observações internas, notificação direta via WhatsApp e impressão de recibo/etiqueta de envio.
- **Central de Mensagens & Atendimento:** caixa de entrada dividida com contador de não lidas, filtros por status e categoria, histórico de respostas e notas internas, templates de resposta rápida (1 clique), envio via WhatsApp/E-mail e registro manual de atendimentos.
- **Catálogo, Estoque & PDV:** CRUD completo de produtos com fotos reais, ajuste rápido de estoque (`+`/`-`) e Ponto de Venda (balcão, WhatsApp e Instagram) com baixa automática no estoque.
- **Base de Clientes (CRM) & Backup:** visão consolidada de clientes com total gasto e exportação/importação validada em JSON.
- **Infraestrutura & Segurança:** servidor local nativo Node.js na porta `3001` (`server.js` / `start.bat`) e `vercel.json` com cabeçalhos de segurança (`X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`).
