import { Car, CreditCard, Clock, BarChart3, Settings, Trash2, Menu, X } from 'lucide-react';
import { colors, btnStyle } from '../utils/styles';

export function Sidebar({ pagina, onPaginaChange, menuAberto, onMenuToggle, pendentes, onLogout, onReset, isMobile, nomeEstabelecimento, emailUsuario }) {
  const SIDEBAR_W = 220;

  const menuItems = [
    { id: 'carros', label: 'Carros', icon: Car },
    { id: 'pagamento', label: 'Pagamento', icon: CreditCard },
    { id: 'aguardando', label: 'Aguardando', icon: Clock, badge: pendentes },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'configuracoes', label: 'Configuracoes', icon: Settings },
  ];

  const navegar = (id) => {
    onPaginaChange(id);
    onMenuToggle();
  };

  const NavButton = ({ item }) => {
    const ativo = pagina === item.id;
    return (
      <button
        onClick={() => navegar(item.id)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '0.65rem',
          padding: '0.7rem 0.9rem', borderRadius: '0.5rem', border: 'none',
          cursor: 'pointer', transition: 'all 0.15s',
          backgroundColor: ativo ? colors.primary : 'transparent',
          color: ativo ? '#fff' : '#cbd5e1',
          fontFamily: 'inherit', fontSize: '0.92rem', fontWeight: 500,
        }}
        onMouseEnter={(e) => { if (!ativo) e.currentTarget.style.backgroundColor = '#334155'; }}
        onMouseLeave={(e) => { if (!ativo) e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <item.icon size={18} />
        <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
        {item.badge > 0 && (
          <span style={{
            padding: '0.1rem 0.45rem', borderRadius: '9999px',
            fontSize: '0.7rem', fontWeight: 700,
            backgroundColor: ativo ? '#fff' : colors.danger,
            color: ativo ? colors.primary : '#fff',
          }}>{item.badge}</span>
        )}
      </button>
    );
  };

  return (
    <>
      {isMobile && (
        <header
          className="no-print"
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, height: 56,
            backgroundColor: colors.dark, color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 1rem', zIndex: 30, boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Car size={22} style={{ color: '#38bdf8' }} />
            <span style={{ fontWeight: 700 }}>{nomeEstabelecimento || 'Lava Jato'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            {pendentes > 0 && (
              <span style={{
                padding: '0.1rem 0.5rem', borderRadius: 9999,
                backgroundColor: colors.danger, color: '#fff',
                fontSize: '0.75rem', fontWeight: 700,
              }}>{pendentes}</span>
            )}
            <button
              onClick={onMenuToggle}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '0.25rem', display: 'flex' }}
            >
              {menuAberto ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </header>
      )}

      {!isMobile && (
        <aside
          className="no-print"
          style={{
            width: SIDEBAR_W, backgroundColor: colors.dark, color: '#fff',
            display: 'flex', flexDirection: 'column',
            position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 20, overflowY: 'auto',
          }}
        >
          <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #334155' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Car size={26} style={{ color: '#38bdf8', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.2 }}>
                  {nomeEstabelecimento || 'Lava Jato'}
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.7rem' }}>Sistema de Gestao</div>
              </div>
            </div>
          </div>
          <nav style={{ flex: 1, padding: '0.75rem' }}>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              {menuItems.map((item) => (
                <li key={item.id}><NavButton item={item} /></li>
              ))}
            </ul>
          </nav>
          <div style={{ padding: '0.75rem', borderTop: '1px solid #334155' }}>
            <div style={{ padding: '0.5rem 0.75rem', marginBottom: '0.5rem', borderRadius: '0.4rem', backgroundColor: '#334155' }}>
              <p style={{ fontSize: '0.65rem', color: '#94a3b8', marginBottom: '0.1rem' }}>Logado como</p>
              <p style={{ fontSize: '0.75rem', color: '#e2e8f0', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {emailUsuario}
              </p>
            </div>
            <button
              onClick={onLogout}
              style={btnStyle('#334155', '#475569', { width: '100%', justifyContent: 'center', fontSize: '0.75rem', marginBottom: '0.4rem' })}
            >
              Sair
            </button>
            <button
              onClick={onReset}
              style={btnStyle(colors.dangerDark, '#b91c1c', { width: '100%', justifyContent: 'center', fontSize: '0.75rem' })}
            >
              <Trash2 size={13} /> Resetar Dados
            </button>
          </div>
        </aside>
      )}

      {isMobile && menuAberto && (
        <>
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 25 }} onClick={onMenuToggle} />
          <div
            className="animate-fade-in no-print"
            style={{
              position: 'fixed', top: 56, left: 0, right: 0,
              backgroundColor: colors.dark, zIndex: 26, padding: '0.75rem',
              boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
            }}
          >
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              {menuItems.map((item) => (
                <li key={item.id}><NavButton item={item} /></li>
              ))}
            </ul>
            <div style={{ borderTop: '1px solid #334155', marginTop: '0.65rem', paddingTop: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <button
                onClick={onLogout}
                style={btnStyle('#334155', '#475569', { width: '100%', justifyContent: 'center' })}
              >
                Sair
              </button>
              <button
                onClick={() => { onMenuToggle(); onReset(); }}
                style={btnStyle(colors.dangerDark, '#b91c1c', { width: '100%', justifyContent: 'center' })}
              >
                <Trash2 size={15} /> Resetar Dados
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
