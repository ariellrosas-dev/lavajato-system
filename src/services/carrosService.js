import { supabase } from './supabase';

export const getCarros = async () => {
  const { data, error } = await supabase.from('carros').select('*').order('nome');
  return error ? [] : data;
};

export const criarCarro = async (carro) => supabase.from('carros').insert(carro);

export const atualizarCarro = async (id, dados) => supabase.from('carros').update(dados).eq('id', id);

export const deletarCarro = async (id) => supabase.from('carros').delete().eq('id', id);
