# Lava Jato - Sistema de Gestão

Sistema completo de gestão para Lava Jato em React com Supabase.

## 🚀 Começando

### 1. Configurar o Supabase

1. Crie uma conta em [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. No SQL Editor, execute o código SQL do arquivo `supabase-schema.sql` na raiz do projeto
4. Habilite o Realtime nas tabelas: **Database** > **Replication** > **Enable Realtime** > selecione `carros`, `servicos` e `servicos_tipo`
5. Copie a **Project URL** e a **anon/public key** das configurações do projeto

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-aqui
```

### 3. Rodar o projeto

```bash
npm install
npm run dev
```

## 🎯 Funcionalidades

- **Cadastro de Carros** - Cadastro, edição e exclusão de veículos
- **Menu de Serviços Personalizável** - Crie quantos serviços quiser com nome e preço próprio
- **Registro de Serviços** - Registro de lavagens selecionando do menu de serviços ativos
- **Pagamentos** - Dinheiro ou Pix, com cálculo automático de troco
- **Aguardando Pagamento** - Lista de pendências com confirmação
- **Dashboard** - Estatísticas dinâmicas por tipo de serviço, filtros e exportação PDF
- **Tempo Real** - Sincronização entre múltiplos dispositivos
- **Reset de Dados** - Limpar todos os dados do sistema

## ⚙️ Menu de Serviços

Em **Configurações** você pode:

- ✅ Adicionar novos serviços com nome e preço
- ✏️ Editar nome e preço dos serviços existentes
- 🔘 Ativar/desativar serviços (apenas serviços ativos aparecem no pagamento)
- 🗑️ Remover serviços que não utiliza mais

O sistema não possui serviços padrão — você cria seu próprio menu do zero.

## 📁 Estrutura do Projeto

```
lava-jato/
├── src/
│   ├── components/          # Componentes UI reutilizáveis
│   │   ├── Input.jsx        # Input com estilo customizado
│   │   ├── Modal.jsx        # Modal genérico
│   │   ├── Spinner.jsx      # Indicador de carregamento
│   │   ├── Toast.jsx        # Notificações toast
│   │   ├── RelatorioPDF.jsx # Relatório para exportação PDF
│   │   └── index.js
│   ├── config/              # Constantes e configurações
│   │   └── constants.js     # DEFAULT_CONFIG
│   ├── hooks/               # Hooks customizados
│   │   ├── useBreakpoint.js # Responsividade (mobile/tablet/desktop)
│   │   ├── useToast.js      # Gerenciamento de notificações
│   │   └── index.js
│   ├── layouts/             # Componentes de layout
│   │   ├── Sidebar.jsx      # Menu lateral de navegação (dark)
│   │   └── index.js
│   ├── pages/               # Páginas da aplicação
│   │   ├── TelaAuth.jsx         # Tela de login
│   │   ├── PaginaCarros.jsx     # Gestão de carros
│   │   ├── PaginaPagamento.jsx  # Registro de serviços
│   │   ├── PaginaAguardando.jsx # Serviços pendentes
│   │   ├── PaginaDashboard.jsx  # Estatísticas e histórico
│   │   ├── PaginaConfiguracoes.jsx # Configurações (serviços, Pix)
│   │   └── index.js
│   ├── services/            # Serviços de API (Supabase)
│   │   ├── supabase.js      # Cliente Supabase
│   │   ├── carrosService.js
│   │   ├── servicosService.js
│   │   ├── configService.js
│   │   ├── servicosTipoService.js
│   │   ├── taxasDevService.js
│   │   └── index.js
│   ├── utils/               # Utilitários
│   │   ├── formatters.js    # Formatação (moeda, data, placa)
│   │   ├── styles.js        # Estilos e cores
│   │   └── index.js
│   ├── App.jsx              # Orquestrador principal
│   ├── main.jsx             # Entry point
│   └── index.css            # Estilos globais
├── supabase-schema.sql      # Schema do banco de dados (com RLS seguro)
├── .env.example             # Exemplo de variáveis de ambiente
├── netlify.toml             # Configuração de deploy
├── package.json
└── vite.config.js
```

## 🗄️ Tabelas do Banco

| Tabela | Descrição |
|---|---|
| `carros` | Veículos cadastrados |
| `servicos` | Registros de serviços realizados |
| `servicos_tipo` | Menu de serviços com preços personalizados |
| `configuracoes` | Configurações gerais (Pix, nome do estabelecimento) |

## 🎨 Design

- **Tema:** Industrial-moderno com acentos em azul-água
- **Paleta:** Primária (#0ea5e9), Sucesso (#22c55e), Alerta (#f59e0b), Erro (#ef4444)
- **Responsivo:** Desktop, tablet e mobile

## 📝 Licença

AGPL-3.0 — Veja o arquivo [LICENSE](LICENSE) para detalhes.

Qualquer uso deste código como serviço (SaaS) requer que o código fonte das modificações seja disponibilizado publicamente. Para uso comercial com código fechado, entre em contato para licenciamento comercial.
