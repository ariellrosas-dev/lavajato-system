import { supabase } from './supabase';

export const getServicos = async () => {
  const { data, error } = await supabase.from('servicos').select('*').order('data_hora', { ascending: false });
  return error ? [] : data;
};

export const criarServico = async (servico) => supabase.from('servicos').insert(servico).select().single();

export const confirmarPagamento = async (id, forma, valor, troco) =>
  supabase.from('servicos').update({
    status: 'pago',
    forma_pagamento: forma,
    valor_recebido: valor,
    troco,
    data_pagamento: new Date().toISOString(),
  }).eq('id', id);

export const cancelarServico = async (id) => supabase.from('servicos').delete().eq('id', id);

export const resetarDados = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('servicos').delete().eq('user_id', user.id);
  await supabase.from('carros').delete().eq('user_id', user.id);
  await supabase.from('servicos_tipo').delete().eq('user_id', user.id);
};
