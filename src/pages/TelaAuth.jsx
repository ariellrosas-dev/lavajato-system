import { useState } from 'react';
import { Car, AlertCircle } from 'lucide-react';
import { supabase } from '../services/supabase';
import { colors, cardStyle, btnStyle } from '../utils/styles';
import { Input, Spinner } from '../components';

export function TelaAuth() {
  const [form, setForm] = useState({ email: '', senha: '' });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSalvando(true);
    setErro('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.senha,
      });
      if (error) throw error;
    } catch (err) {
      setErro(
        err.message === 'Invalid login credentials'
          ? 'Email ou senha incorretos.'
          : err.message || 'Erro na autenticacao.'
      );
    }
    setSalvando(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.bg,
        padding: '1rem',
      }}
    >
      <div style={{ ...cardStyle({ maxWidth: 400, width: '100%', padding: '2rem' }) }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: 64,
              height: 64,
              backgroundColor: colors.blueLighter,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
            }}
          >
            <Car size={34} style={{ color: colors.primary }} />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: colors.dark, marginBottom: '0.25rem' }}>
            Lava Jato
          </h1>
          <p style={{ color: colors.muted, fontSize: '0.9rem' }}>
            {'Sistema de Gestão \u2014 Acesso Restrito'}
          </p>
        </div>
        {erro && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertCircle size={16} />
            {erro}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '0.25rem',
                color: colors.darkMid,
              }}
            >
              Email
            </label>
            <Input
              type="email"
              required
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '0.25rem',
                color: colors.darkMid,
              }}
            >
              Senha
            </label>
            <Input
              type="password"
              required
              placeholder={'\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022'}
              minLength={6}
              value={form.senha}
              onChange={(e) => setForm((f) => ({ ...f, senha: e.target.value }))}
            />
          </div>
          <button
            type="submit"
            disabled={salvando}
            style={btnStyle(colors.primary, colors.primaryDark, {
              width: '100%',
              justifyContent: 'center',
              padding: '0.85rem',
              fontSize: '1rem',
              marginTop: '0.5rem',
              opacity: salvando ? 0.7 : 1,
            })}
          >
            {salvando ? (
              <>
                <Spinner size={18} /> Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </button>
        </form>
        <p
          style={{
            textAlign: 'center',
            marginTop: '1.25rem',
            fontSize: '0.78rem',
            color: colors.muted,
          }}
        >
          Acesso permitido apenas para usuarios autorizados.
        </p>
      </div>
    </div>
  );
}
