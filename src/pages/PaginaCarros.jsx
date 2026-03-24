import { useState, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, Check, X, AlertCircle, Car as CarIcon, CarFront, Truck } from 'lucide-react';
import { colors, cardStyle, btnStyle, toggleCardStyle, badgeStyle } from '../utils/styles';
import { formatPlaca } from '../utils/formatters';
import { Input, Spinner, Modal } from '../components';

export function PaginaCarros({ carros, servicos, onSalvar, onExcluir, toast, isMobile }) {
  const [busca, setBusca] = useState('');
  const [modalCarro, setModalCarro] = useState(false);
  const [editandoCarro, setEditandoCarro] = useState(null);
  const [formCarro, setFormCarro] = useState({ nome: '', modelo: '', placa: '', tamanho: 'normal' });
  const [salvando, setSalvando] = useState(false);
  const [modalConfirmacao, setModalConfirmacao] = useState(null);

  const carrosFiltrados = useMemo(() => {
    if (!busca) return carros;
    const b = busca.toLowerCase();
    return carros.filter((c) => c.placa.toLowerCase().includes(b) || c.nome.toLowerCase().includes(b));
  }, [carros, busca]);

  const abrirModalCarro = (carro = null) => {
    setEditandoCarro(carro);
    setFormCarro(
      carro
        ? { nome: carro.nome, modelo: carro.modelo, placa: carro.placa, tamanho: carro.tamanho || 'normal' }
        : { nome: '', modelo: '', placa: '', tamanho: 'normal' }
    );
    setModalCarro(true);
  };

  const handleSalvarCarro = async () => {
    if (!formCarro.nome || !formCarro.modelo || !formCarro.placa) {
      toast('Preencha todos os campos', 'error');
      return;
    }
    setSalvando(true);
    try {
      await onSalvar(editandoCarro?.id, formCarro);
      toast(editandoCarro ? 'Carro atualizado!' : 'Carro cadastrado!');
      setModalCarro(false);
      setEditandoCarro(null);
    } catch (err) {
      toast(err.message || 'Erro ao salvar. Tente novamente.', 'error');
    }
    setSalvando(false);
  };

  const handleExcluirCarro = async () => {
    try {
      await onExcluir(modalConfirmacao.id);
      toast('Carro excluido!');
      setModalConfirmacao(null);
    } catch {
      toast('Erro ao excluir.', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: isMobile ? '1.4rem' : '1.75rem', fontWeight: 700, color: colors.dark }}>
          Cadastro de Carros
        </h2>
        <button onClick={() => abrirModalCarro()} style={btnStyle(colors.primary, colors.primaryDark)} className="no-print">
          <Plus size={18} /> Novo Carro
        </button>
      </div>

      <div style={cardStyle()}>
        {carros.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: colors.muted }}>
            <CarIcon size={56} style={{ margin: '0 auto 1rem', opacity: 0.25 }} />
            <p style={{ fontSize: '1.05rem' }}>Nenhum carro cadastrado</p>
            <p style={{ fontSize: '0.85rem' }}>Clique em "Novo Carro" para adicionar</p>
          </div>
        ) : (
          <>
            {busca && (
              <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                <Search size={17} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: colors.muted }} />
                <Input placeholder="Buscar por placa ou nome..." value={busca} onChange={(e) => setBusca(e.target.value)} style={{ paddingLeft: '2.5rem', fontSize: '0.9rem' }} />
              </div>
            )}
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 360 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid ' + colors.border }}>
                    {['#', 'Proprietario', 'Modelo', 'Placa', 'Tamanho', ''].map((h, i) => (
                      <th key={h || i} style={{
                        textAlign: h === '' ? 'right' : h === '#' ? 'center' : 'left',
                        padding: '0.6rem 0.75rem', fontWeight: 600, color: colors.darkLight,
                        fontSize: '0.83rem', whiteSpace: 'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {carrosFiltrados.map((carro, idx) => (
                    <tr key={carro.id} style={{ borderBottom: '1px solid ' + colors.borderLight }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = ''}
                    >
                      <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center', color: colors.muted, fontSize: '0.85rem', fontWeight: 600 }}>{idx + 1}</td>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 500, fontSize: '0.9rem' }}>{carro.nome}</td>
                      <td style={{ padding: '0.6rem 0.75rem', fontSize: '0.9rem', color: colors.muted }}>{carro.modelo}</td>
                      <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'monospace', fontWeight: 700, color: colors.dark }}>{carro.placa}</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>
                        <span style={badgeStyle(carro.tamanho === 'grande' ? 'warning' : 'success')}>
                          {carro.tamanho === 'grande' ? 'Grande' : 'Normal'}
                        </span>
                      </td>
                      <td style={{ padding: '0.6rem 0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }} className="no-print">
                        <button
                          onClick={() => abrirModalCarro(carro)}
                          style={{ padding: '0.4rem', color: colors.muted, background: 'none', border: 'none', cursor: 'pointer', borderRadius: '0.35rem' }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = colors.primary; e.currentTarget.style.backgroundColor = '#f1f5f9'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = colors.muted; e.currentTarget.style.backgroundColor = ''; }}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setModalConfirmacao({ tipo: 'carro', id: carro.id, nome: carro.nome })}
                          style={{ padding: '0.4rem', color: colors.muted, background: 'none', border: 'none', cursor: 'pointer', borderRadius: '0.35rem', marginLeft: '0.2rem' }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = colors.danger; e.currentTarget.style.backgroundColor = '#fef2f2'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = colors.muted; e.currentTarget.style.backgroundColor = ''; }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {modalCarro && (
        <Modal onClose={() => { setModalCarro(false); setEditandoCarro(null); }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{editandoCarro ? 'Editar Carro' : 'Novo Carro'}</h3>
            <button onClick={() => { setModalCarro(false); setEditandoCarro(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.muted }}><X size={20} /></button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {[{ label: 'Nome do Proprietario', key: 'nome', placeholder: 'Ex: Joao Silva' },
              { label: 'Modelo do Carro', key: 'modelo', placeholder: 'Ex: Civic, Hilux, HB20' },
              { label: 'Placa', key: 'placa', placeholder: 'ABC-1234', mono: true, maxLength: 8 },
            ].map(({ label, key, placeholder, mono, maxLength }) => (
              <div key={key}>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.25rem' }}>{label}</label>
                <Input
                  type="text" value={formCarro[key]} maxLength={maxLength}
                  onChange={(e) => setFormCarro((p) => ({ ...p, [key]: key === 'placa' ? formatPlaca(e.target.value) : e.target.value }))}
                  style={mono ? { fontFamily: 'monospace', textTransform: 'uppercase' } : {}}
                  placeholder={placeholder}
                />
                {key === 'placa' && <p style={{ fontSize: '0.7rem', color: colors.muted, marginTop: '0.2rem' }}>Formato: ABC-1234 ou ABC1D23</p>}
              </div>
            ))}
            <div>
              <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.45rem' }}>Tamanho do Veiculo</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                {[{ id: 'normal', label: 'Normal', icon: CarFront }, { id: 'grande', label: 'Grande', icon: Truck }].map(({ id, label, icon: Ic }) => {
                  const ativo = formCarro.tamanho === id;
                  return (
                    <button key={id} type="button" onClick={() => setFormCarro((p) => ({ ...p, tamanho: id }))}
                      style={{ ...toggleCardStyle(ativo), display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 0.9rem' }}>
                      <Ic size={22} style={{ color: ativo ? colors.primary : '#94a3b8' }} />
                      <div style={{ textAlign: 'left' }}><div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{label}</div></div>
                    </button>
                  );
                })}
              </div>
            </div>
            <button onClick={handleSalvarCarro} disabled={salvando}
              style={btnStyle(colors.primary, colors.primaryDark, { width: '100%', padding: '0.75rem', justifyContent: 'center', marginTop: '0.15rem', opacity: salvando ? 0.7 : 1 })}>
              {salvando ? <><Spinner size={17} /> Salvando...</> : <><Check size={17} /> {editandoCarro ? 'Salvar Alteracoes' : 'Cadastrar Carro'}</>}
            </button>
          </div>
        </Modal>
      )}

      {modalConfirmacao && (
        <Modal onClose={() => setModalConfirmacao(null)} maxWidth="22rem">
          <div style={{ textAlign: 'center', marginBottom: '1.2rem' }}>
            <div style={{ width: 52, height: 52, backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.8rem' }}>
              <AlertCircle size={26} style={{ color: colors.danger }} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Confirmar Exclusao</h3>
            <p style={{ color: colors.muted, marginTop: '0.35rem', fontSize: '0.87rem' }}>
              Excluir o carro{modalConfirmacao.nome ? ` "${modalConfirmacao.nome}"` : ''}?
            </p>
            <p style={{ fontSize: '0.78rem', color: colors.danger, marginTop: '0.2rem' }}>Esta acao nao pode ser desfeita.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button onClick={() => setModalConfirmacao(null)} style={btnStyle('#e2e8f0', '#cbd5e1', { flex: 1, justifyContent: 'center', color: '#475569' })}>Cancelar</button>
            <button onClick={handleExcluirCarro} style={btnStyle(colors.danger, colors.dangerDark, { flex: 1, justifyContent: 'center' })}><Trash2 size={15} /> Excluir</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
