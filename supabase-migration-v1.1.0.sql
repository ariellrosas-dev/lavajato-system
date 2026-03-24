-- =============================================
-- LAVA JATO - MIGRAÇÃO v1.1.0 (banco existente)
-- Execute este SQL no Supabase SQL Editor
-- Use este arquivo se o banco JÁ TEM dados
-- =============================================

-- 1. Adicionar coluna user_id em todas as tabelas
ALTER TABLE carros ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE servicos ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE servicos_tipo ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Recriar tabela configuracoes com user_id
-- (não dá para adicionar UNIQUE em coluna existente facilmente, então recria)
CREATE TABLE IF NOT EXISTS configuracoes_new (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  preco_normal NUMERIC(10,2) NOT NULL DEFAULT 30.00,
  preco_grande NUMERIC(10,2) NOT NULL DEFAULT 35.00,
  chave_pix TEXT,
  qrcode_pix_url TEXT,
  nome_estabelecimento TEXT DEFAULT 'Lava Jato'
);

-- Migrar dados da tabela antiga (se existir)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'configuracoes' AND table_name != 'configuracoes_new') THEN
    -- Copiar dados antigos para a nova tabela vinculando ao primeiro usuário
    -- NOTA: só funciona se houver pelo menos 1 usuário no auth.users
    INSERT INTO configuracoes_new (user_id, preco_normal, preco_grande, chave_pix, qrcode_pix_url, nome_estabelecimento)
    SELECT
      (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
      COALESCE(preco_normal, 30.00),
      COALESCE(preco_grande, 35.00),
      chave_pix,
      qrcode_pix_url,
      COALESCE(nome_estabelecimento, 'Lava Jato')
    FROM configuracoes
    LIMIT 1
    ON CONFLICT DO NOTHING;

    DROP TABLE configuracoes;
  END IF;
END $$;

ALTER TABLE configuracoes_new RENAME TO configuracoes;

-- 3. Remover UNIQUE antigo de placa (era global, agora é por usuário)
ALTER TABLE carros DROP CONSTRAINT IF EXISTS carros_placa_key;

-- 4. Adicionar UNIQUE por usuário (mesma placa pode existir em contas diferentes)
ALTER TABLE carros ADD CONSTRAINT carros_user_placa UNIQUE(user_id, placa);

-- 5. Remover CHECK constraint de tipo_lavagem (se existir)
ALTER TABLE servicos DROP CONSTRAINT IF EXISTS servicos_tipo_lavagem_check;

-- 6. Habilitar RLS
ALTER TABLE carros ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos_tipo ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;

-- 7. Políticas RLS - Carros
DROP POLICY IF EXISTS "acesso_publico_carros" ON carros;
DROP POLICY IF EXISTS "auth_carros_select" ON carros;
DROP POLICY IF EXISTS "auth_carros_insert" ON carros;
DROP POLICY IF EXISTS "auth_carros_update" ON carros;
DROP POLICY IF EXISTS "auth_carros_delete" ON carros;

CREATE POLICY "auth_carros_select" ON carros FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_carros_insert" ON carros FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_carros_update" ON carros FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_carros_delete" ON carros FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 8. Políticas RLS - Servicos
DROP POLICY IF EXISTS "acesso_publico_servicos" ON servicos;
DROP POLICY IF EXISTS "auth_servicos_select" ON servicos;
DROP POLICY IF EXISTS "auth_servicos_insert" ON servicos;
DROP POLICY IF EXISTS "auth_servicos_update" ON servicos;
DROP POLICY IF EXISTS "auth_servicos_delete" ON servicos;

CREATE POLICY "auth_servicos_select" ON servicos FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_servicos_insert" ON servicos FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_servicos_update" ON servicos FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_servicos_delete" ON servicos FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 9. Políticas RLS - Servicos Tipo
DROP POLICY IF EXISTS "acesso_publico_servicos_tipo" ON servicos_tipo;
DROP POLICY IF EXISTS "auth_servicos_tipo_select" ON servicos_tipo;
DROP POLICY IF EXISTS "auth_servicos_tipo_insert" ON servicos_tipo;
DROP POLICY IF EXISTS "auth_servicos_tipo_update" ON servicos_tipo;
DROP POLICY IF EXISTS "auth_servicos_tipo_delete" ON servicos_tipo;

CREATE POLICY "auth_servicos_tipo_select" ON servicos_tipo FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_servicos_tipo_insert" ON servicos_tipo FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_servicos_tipo_update" ON servicos_tipo FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_servicos_tipo_delete" ON servicos_tipo FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 10. Políticas RLS - Configuracoes
DROP POLICY IF EXISTS "acesso_publico_configuracoes" ON configuracoes;
DROP POLICY IF EXISTS "auth_config_select" ON configuracoes;
DROP POLICY IF EXISTS "auth_config_insert" ON configuracoes;
DROP POLICY IF EXISTS "auth_config_update" ON configuracoes;

CREATE POLICY "auth_config_select" ON configuracoes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "auth_config_insert" ON configuracoes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "auth_config_update" ON configuracoes FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 11. Índices
CREATE INDEX IF NOT EXISTS idx_carros_user ON carros(user_id);
CREATE INDEX IF NOT EXISTS idx_servicos_user ON servicos(user_id);
CREATE INDEX IF NOT EXISTS idx_servicos_tipo_user ON servicos_tipo(user_id);
CREATE INDEX IF NOT EXISTS idx_servicos_data ON servicos(user_id, data_hora DESC);

-- =============================================
-- NOTA: Os dados antigos NÃO terão user_id
-- Eles ficarão inacessíveis até serem vinculados
-- ou deletados. Dados novos terão user_id correto.
-- =============================================
