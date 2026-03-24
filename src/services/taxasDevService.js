import { supabase } from './supabase';

export const getTaxasDev = async () => {
  const { data, error } = await supabase.from('taxas_dev').select('*').order('criado_em', { ascending: false });
  return error ? [] : data;
};

export const criarTaxaDev = async (taxa) => supabase.from('taxas_dev').insert(taxa);

export const marcarTaxasPagas = async () =>
  supabase.from('taxas_dev')
    .update({ status: 'pago', pago_em: new Date().toISOString() })
    .eq('status', 'pendente');
