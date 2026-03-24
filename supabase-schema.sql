-- =============================================
-- LAVA JATO - SCHEMA COMPLETO (v2 - Seguro)
-- Execute este SQL no Supabase SQL Editor
-- =============================================

-- =============================================
-- TABELAS
-- =============================================

-- Tabela de carros
CREATE TABLE IF NOT EXISTS carros (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  modelo TEXT NOT NULL,
  placa TEXT NOT NULL,
  tamanho TEXT NOT NULL DEFAULT 'normal',
  criado_em TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, placa)
);

-- Tabela de servicos
CREATE TABLE IF NOT EXISTS servicos (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  carro_id BIGINT REFERENCES carros(id) ON DELETE SET NULL,
  nome_proprietario TEXT NOT NULL,
  modelo TEXT NOT NULL,
  placa TEXT NOT NULL,
  tipo_lavagem TEXT NOT NULL,
  preco_lavagem NUMERIC(10,2) NOT NULL,
  forma_pagamento TEXT NOT NULL CHECK (forma_pagamento IN ('dinheiro', 'pix')),
  valor_recebido NUMERIC(10,2),
  troco NUMERIC(10,2),
  status TEXT NOT NULL DEFAULT 'pago' CHECK (status IN ('pago', 'pendente')),
  data_hora TIMESTAMPTZ DEFAULT NOW(),
  data_pagamento TIMESTAMPTZ
);

-- Tabela de tipos de servico
CREATE TABLE IF NOT EXISTS servicos_tipo (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  preco NUMERIC(10,2) NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT true,
  ordem INTEGER NOT NULL DEFAULT 0,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de configuracoes (uma por usuario)
CREATE TABLE IF NOT EXISTS configuracoes (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  preco_normal NUMERIC(10,2) NOT NULL DEFAULT 30.00,
  preco_grande NUMERIC(10,2) NOT NULL DEFAULT 35.00,
  chave_pix TEXT,
  qrcode_pix_url TEXT,
  nome_estabelecimento TEXT DEFAULT 'Lava Jato'
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Habilitar RLS em TODAS as tabelas
ALTER TABLE carros ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos_tipo ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;

-- Políticas: cada usuário acessa apenas seus próprios dados

-- Carros
DROP POLICY IF EXISTS "auth_carros_select" ON carros;
CREATE POLICY "auth_carros_select" ON carros FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_carros_insert" ON carros;
CREATE POLICY "auth_carros_insert" ON carros FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_carros_update" ON carros;
CREATE POLICY "auth_carros_update" ON carros FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_carros_delete" ON carros;
CREATE POLICY "auth_carros_delete" ON carros FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Servicos
DROP POLICY IF EXISTS "auth_servicos_select" ON servicos;
CREATE POLICY "auth_servicos_select" ON servicos FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_servicos_insert" ON servicos;
CREATE POLICY "auth_servicos_insert" ON servicos FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_servicos_update" ON servicos;
CREATE POLICY "auth_servicos_update" ON servicos FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_servicos_delete" ON servicos;
CREATE POLICY "auth_servicos_delete" ON servicos FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Servicos Tipo
DROP POLICY IF EXISTS "auth_servicos_tipo_select" ON servicos_tipo;
CREATE POLICY "auth_servicos_tipo_select" ON servicos_tipo FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_servicos_tipo_insert" ON servicos_tipo;
CREATE POLICY "auth_servicos_tipo_insert" ON servicos_tipo FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_servicos_tipo_update" ON servicos_tipo;
CREATE POLICY "auth_servicos_tipo_update" ON servicos_tipo FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_servicos_tipo_delete" ON servicos_tipo;
CREATE POLICY "auth_servicos_tipo_delete" ON servicos_tipo FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Configuracoes
DROP POLICY IF EXISTS "auth_config_select" ON configuracoes;
CREATE POLICY "auth_config_select" ON configuracoes FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_config_insert" ON configuracoes;
CREATE POLICY "auth_config_insert" ON configuracoes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "auth_config_update" ON configuracoes;
CREATE POLICY "auth_config_update" ON configuracoes FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =============================================
-- ÍNDICES
-- =============================================
CREATE INDEX IF NOT EXISTS idx_carros_user ON carros(user_id);
CREATE INDEX IF NOT EXISTS idx_servicos_user ON servicos(user_id);
CREATE INDEX IF NOT EXISTS idx_servicos_tipo_user ON servicos_tipo(user_id);
CREATE INDEX IF NOT EXISTS idx_servicos_data ON servicos(user_id, data_hora DESC);

-- =============================================
-- HABILITAR REALTIME
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE carros;
ALTER PUBLICATION supabase_realtime ADD TABLE servicos;
ALTER PUBLICATION supabase_realtime ADD TABLE servicos_tipo;

-- =============================================
-- NOTAS DE SEGURANÇA
-- =============================================
--
-- 1. A chave 'anon' no frontend é PÚBLICA e SEGURA
--    Ela só permite operações em tabelas com políticas RLS
--
-- 2. Cada usuário vê apenas SEUS dados (isolamento total)
--    Isso é garantido pelas políticas RLS com auth.uid() = user_id
--
-- 3. A tabela 'configuracoes' tem UNIQUE(user_id) — uma config por usuário
--
-- 4. DELETE em carros ou servicos é CASCADE — ao deletar conta, dados são removidos
--
-- 5. Para criar o primeiro usuário sem confirmação de email:
--    Authentication > Providers > Email > Confirm email = OFF
