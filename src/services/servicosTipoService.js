import { supabase } from './supabase';

export const getServicosTipo = async () => {
  try {
    const { data, error } = await supabase.from('servicos_tipo').select('*').order('ordem');
    return error ? [] : (data || []);
  } catch {
    return [];
  }
};

export const criarServicoTipo = async (servicoTipo) =>
  supabase.from('servicos_tipo').insert(servicoTipo).select().single();

export const atualizarServicoTipo = async (id, dados) =>
  supabase.from('servicos_tipo').update(dados).eq('id', id).select().single();

export const deletarServicoTipo = async (id) =>
  supabase.from('servicos_tipo').delete().eq('id', id);
