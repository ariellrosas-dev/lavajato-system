import { supabase } from './supabase';

const DEFAULT_CONFIG = {
  preco_normal: 30.00,
  preco_grande: 35.00,
  chave_pix: '',
  qrcode_pix_url: '',
  nome_estabelecimento: 'Lava Jato',
};

export const getConfiguracoes = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return DEFAULT_CONFIG;
    const { data, error } = await supabase.from('configuracoes').select('*').eq('user_id', user.id).single();
    return error ? DEFAULT_CONFIG : data;
  } catch {
    return DEFAULT_CONFIG;
  }
};

export const salvarConfiguracoes = async (config) =>
  supabase.from('configuracoes').upsert(config, { onConflict: 'user_id' }).select().single();
