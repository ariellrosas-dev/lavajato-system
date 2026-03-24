import { useState, useEffect, useMemo, useCallback } from 'react';
import { Loader, AlertCircle, CarFront, Truck, Car, DollarSign, QrCode, Check, X, Copy } from 'lucide-react';
import { supabase } from './services/supabase';
import {
  getCarros, criarCarro, atualizarCarro, deletarCarro,
  getServicos, criarServico, confirmarPagamento, cancelarServico, resetarDados,
  getConfiguracoes, salvarConfiguracoes,
  getServicosTipo, criarServicoTipo, atualizarServicoTipo, deletarServicoTipo,
} from './services';
import { colors, btnStyle, toggleCardStyle } from './utils/styles';
import { formatCurrency } from './utils/formatters';
import { useBreakpoint, useToast } from './hooks';
import { Toast, Modal, Spinner, Input } from './components';
import { RelatorioPDF } from './components/RelatorioPDF';
import { Sidebar } from './layouts';
import { TelaAuth, PaginaCarros, PaginaPagamento } from './pages';
import { PaginaAguardando } from './pages/PaginaAguardando';
import { PaginaDashboard } from './pages/PaginaDashboard';
import { PaginaConfiguracoes } from './pages/PaginaConfiguracoes';

const GLOBAL_STYLES = `
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fadeSlideUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
@keyframes slideRight { from { opacity:0; transform:translateX(60px); } to { opacity:1; transform:translateX(0); } }
.animate-fade-in { animation: fadeSlideUp 160ms ease-out; }
.animate-slide-right { animation: slideRight 280ms ease-out; }
@media print {
  body * { visibility: hidden !important; }
  #relatorio-pdf, #relatorio-pdf * { visibility: visible !important; }
  #relatorio-pdf { position: fixed !important; top: 0 !important; left: 0 !important; width: 100% !important; padding: 1.5rem !important; background: white !important; font-family: Arial, sans-serif !important; font-size: 11px !important; color: #000 !important; }
  #relatorio-pdf table { width: 100% !important; border-collapse: collapse !important; }
  #relatorio-pdf th, #relatorio-pdf td { border: 1px solid #ccc !important; padding: 4px 8px !important; font-size: 10px !important; text-align: left !important; }
  #relatorio-pdf th { background: #f1f5f9 !important; font-weight: bold !important; }
  #relatorio-pdf tr { page-break-inside: avoid !important; }
  #relatorio-pdf .stats-grid { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 8px !important; margin-bottom: 16px !important; }
  #relatorio-pdf .stat-box { border: 1px solid #ccc !important; padding: 6px 10px !important; border-radius: 4px !important; }
  #relatorio-pdf .stat-label { font-size: 9px !important; color: #666 !important; }
  #relatorio-pdf .stat-value { font-size: 14px !important; font-weight: bold !important; margin-top: 2px !important; }
  @page { margin: 1.5cm; size: A4 landscape; }
}
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
`;

const ICONES_MAP = { CarFront, Truck, Car };

function AppPrincipal({ usuario, onLogout }) {
  const { isMobile, isTablet } = useBreakpoint();
  const { toastMsg, showToast } = useToast();
  const SIDEBAR_W = 220;

  const [pagina, setPagina] = useState('carros');
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [menuAberto, setMenuAberto] = useState(false);

  const [carros, setCarros] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [servicosTipo, setServicosTipo] = useState([]);
  const [config, setConfig] = useState({ id: 1, nome_estabelecimento: 'Lava Jato' });

  const [filtroInicio, setFiltroInicio] = useState('');
  const [filtroFim, setFiltroFim] = useState('');

  const [confirmarPagModal, setConfirmarPagModal] = useState(null);
  const [formaPagConf, setFormaPagConf] = useState('dinheiro');
  const [valorRecConf, setValorRecConf] = useState('');
  const [resetConfirm, setResetConfirm] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const [pagamentoParcialModal, setPagamentoParcialModal] = useState(null);

  const tiposLavagem = useMemo(() => {
    const iconesNomes = ['CarFront', 'Truck', 'Car', 'CarFront', 'Truck', 'Car', 'CarFront', 'Truck'];
    return servicosTipo
      .filter((st) => st.ativo !== false)
      .map((st, idx) => ({
        id: String(st.id),
        label: st.nome,
        preco: parseFloat(st.preco) || 0,
        icon: ICONES_MAP[iconesNomes[idx % iconesNomes.length]] || Car,
      }));
  }, [servicosTipo]);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const [c, s, cfg, st] = await Promise.all([
        getCarros(), getServicos(), getConfiguracoes(), getServicosTipo(),
      ]);
      setCarros(c || []);
      setServicos(s || []);
      setServicosTipo(st || []);
      if (cfg) setConfig(cfg);
    } catch (err) {
      console.error('Erro ao carregar:', err);
      setErro('Falha ao conectar. Verifique sua internet.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    carregar();
    try {
      const ch = supabase
        .channel('lj')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'carros' }, carregar)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'servicos' }, carregar)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'servicos_tipo' }, carregar)
        .subscribe();
      return () => supabase.removeChannel(ch);
    } catch (err) { console.error('Erro realtime:', err); }
  }, [carregar]);

  const pendentes = useMemo(() => servicos.filter((s) => s.status === 'pendente').length, [servicos]);

  const getUserId = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id;
  };

  const servicosFiltrados = useMemo(() => {
    let r = [...servicos];
    if (filtroInicio) { const d = new Date(filtroInicio); d.setHours(0, 0, 0, 0); r = r.filter((s) => new Date(s.data_hora) >= d); }
    if (filtroFim) { const d = new Date(filtroFim); d.setHours(23, 59, 59, 999); r = r.filter((s) => new Date(s.data_hora) <= d); }
    return r;
  }, [servicos, filtroInicio, filtroFim]);

  const stats = useMemo(() => {
    const pagos = servicosFiltrados.filter((s) => s.status === 'pago');
    const porTipo = {};
    tiposLavagem.forEach((t) => { porTipo[t.id] = { label: t.label, count: 0, total: 0 }; });
    pagos.forEach((s) => {
      const key = s.tipo_lavagem;
      if (!porTipo[key]) porTipo[key] = { label: key, count: 0, total: 0 };
      porTipo[key].count++;
      porTipo[key].total += parseFloat(s.preco_lavagem);
    });
    return {
      faturamento: pagos.reduce((a, s) => a + parseFloat(s.preco_lavagem), 0),
      total: pagos.length,
      pendentes: servicosFiltrados.filter((s) => s.status === 'pendente').length,
      porTipo,
      dinheiro: pagos.filter((s) => s.forma_pagamento === 'dinheiro').reduce((a, s) => a + parseFloat(s.preco_lavagem), 0),
      pix: pagos.filter((s) => s.forma_pagamento === 'pix').reduce((a, s) => a + parseFloat(s.preco_lavagem), 0),
    };
  }, [servicosFiltrados, tiposLavagem]);

  const handleSalvarCarro = async (id, dados) => {
    if (id) {
      const { error } = await atualizarCarro(id, dados);
      if (error) throw new Error(error.code === '23505' ? 'Placa ja cadastrada' : 'Erro ao salvar');
    } else {
      const uid = await getUserId();
      const { error } = await criarCarro({ ...dados, user_id: uid });
      if (error) throw new Error(error.code === '23505' ? 'Placa ja cadastrada' : 'Erro ao salvar');
    }
    await carregar();
  };

  const handleExcluirCarro = async (id) => {
    const { error } = await deletarCarro(id);
    if (error) throw error;
    await carregar();
  };

  const handleRegistrarServico = async (dados) => {
    const uid = await getUserId();
    if (dados.pagamentoParcial) {
      const pp = dados.pagamentoParcial;
      const { error } = await criarServico({
        user_id: uid,
        carro_id: pp.carro.id, nome_proprietario: pp.carro.nome,
        modelo: pp.carro.modelo, placa: pp.carro.placa,
        tipo_lavagem: pp.tipo, preco_lavagem: pp.preco,
        forma_pagamento: pp.forma, valor_recebido: pp.valorRecebido,
        troco: 0, status: 'pendente',
        data_hora: new Date().toISOString(), data_pagamento: null,
      });
      if (error) throw error;
      showToast('Servico registrado com pagamento parcial', 'warning');
      await carregar();
      return;
    }
    const { error } = await criarServico({ ...dados, user_id: uid });
    if (error) throw error;
    await carregar();
  };

  const handleConfirmarPagamento = async (servico) => {
    setConfirmarPagModal(servico.id);
    setFormaPagConf(servico.forma_pagamento || 'dinheiro');
    setValorRecConf('');
  };

  const handleConfirmarPagamentoSubmit = async () => {
    const servicoConf = servicos.find((s) => s.id === confirmarPagModal);
    if (!servicoConf) return;
    const valor = parseFloat(valorRecConf) || 0;
    const troco = Math.max(0, valor - parseFloat(servicoConf.preco_lavagem));
    try {
      const { error } = await confirmarPagamento(confirmarPagModal, formaPagConf, valor, troco);
      if (error) throw error;
      showToast('Pagamento confirmado!');
      setConfirmarPagModal(null);
      setFormaPagConf('dinheiro');
      setValorRecConf('');
      await carregar();
    } catch { showToast('Erro ao confirmar pagamento.', 'error'); }
  };

  const handleCancelarServico = async (id) => {
    try {
      const { error } = await cancelarServico(id);
      if (error) throw error;
      showToast('Servico cancelado.', 'warning');
      await carregar();
    } catch { showToast('Erro ao cancelar.', 'error'); }
  };

  const handleReset = async () => {
    setSalvando(true);
    try {
      await resetarDados();
      showToast('Dados resetados!', 'warning');
      setResetConfirm(false);
      await carregar();
    } catch { showToast('Erro ao resetar.', 'error'); }
    setSalvando(false);
  };

  const handleSalvarConfig = async (formConfig) => {
    const uid = await getUserId();
    const { data, error } = await salvarConfiguracoes({ ...formConfig, user_id: uid });
    if (error) throw error;
    setConfig(data);
    await carregar();
  };

  const handleAddServicoTipo = async (dados) => {
    const uid = await getUserId();
    const { error } = await criarServicoTipo({ ...dados, user_id: uid });
    if (error) throw error;
    await carregar();
  };
  const handleToggleServicoTipo = async (st) => { const { error } = await atualizarServicoTipo(st.id, { ativo: !st.ativo }); if (error) throw error; showToast(st.ativo ? 'Servico desativado' : 'Servico ativado'); await carregar(); };
  const handleDeleteServicoTipo = async (id) => { const { error } = await deletarServicoTipo(id); if (error) throw error; showToast('Servico removido!'); await carregar(); };
  const handleUpdatePrecoServico = async (st, novoPreco) => { const { error } = await atualizarServicoTipo(st.id, { preco: parseFloat(novoPreco) || 0 }); if (error) throw error; await carregar(); };
  const handleUpdateNomeServico = async (st, novoNome) => { if (!novoNome.trim()) { showToast('Nome nao pode ser vazio', 'error'); return; } const { error } = await atualizarServicoTipo(st.id, { nome: novoNome.trim() }); if (error) throw error; showToast('Nome atualizado!'); await carregar(); };

  const exportarPDF = () => { const el = document.getElementById('relatorio-pdf'); if (el) el.style.display = 'block'; window.print(); if (el) el.style.display = 'none'; };

  const servicoConf = confirmarPagModal ? servicos.find((s) => s.id === confirmarPagModal) : null;
  const trocoConf = useMemo(() => {
    if (!servicoConf || !valorRecConf) return null;
    return parseFloat(valorRecConf) - parseFloat(servicoConf.preco_lavagem);
  }, [servicoConf, valorRecConf]);

  const renderPagina = () => {
    switch (pagina) {
      case 'carros':
        return <PaginaCarros carros={carros} servicos={servicos} onSalvar={handleSalvarCarro} onExcluir={handleExcluirCarro} toast={showToast} isMobile={isMobile} />;
      case 'pagamento':
        return <PaginaPagamento carros={carros} servicos={servicos} tiposLavagem={tiposLavagem} config={config} onRegistrar={handleRegistrarServico} toast={showToast} isMobile={isMobile} isTablet={isTablet} />;
      case 'aguardando':
        return <PaginaAguardando servicos={servicos} tiposLavagem={tiposLavagem} config={config} onConfirmarPagamento={handleConfirmarPagamento} onCancelarServico={handleCancelarServico} toast={showToast} isMobile={isMobile} isTablet={isTablet} />;
      case 'dashboard':
        return <PaginaDashboard servicos={servicos} servicosFiltrados={servicosFiltrados} tiposLavagem={tiposLavagem} carros={carros} filtroInicio={filtroInicio} filtroFim={filtroFim} onFiltroInicioChange={setFiltroInicio} onFiltroFimChange={setFiltroFim} onExportarPDF={exportarPDF} isMobile={isMobile} isTablet={isTablet} />;
      case 'configuracoes':
        return <PaginaConfiguracoes servicosTipo={servicosTipo} config={config} onSaveConfig={handleSalvarConfig} onAddServicoTipo={handleAddServicoTipo} onToggleServicoTipo={handleToggleServicoTipo} onDeleteServicoTipo={handleDeleteServicoTipo} onUpdatePrecoServico={handleUpdatePrecoServico} onUpdateNomeServico={handleUpdateNomeServico} toast={showToast} isMobile={isMobile} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: colors.bg }}>
      <RelatorioPDF servicos={servicosFiltrados} stats={stats} filtroInicio={filtroInicio} filtroFim={filtroFim} carros={carros} config={config} tiposLavagem={tiposLavagem} />

      <Sidebar
        pagina={pagina} onPaginaChange={setPagina}
        menuAberto={menuAberto} onMenuToggle={() => setMenuAberto((v) => !v)}
        pendentes={pendentes} onLogout={onLogout}
        onReset={() => setResetConfirm(true)}
        isMobile={isMobile}
        nomeEstabelecimento={config.nome_estabelecimento}
        emailUsuario={usuario?.email}
      />

      <main style={{ flex: 1, marginLeft: isMobile ? 0 : SIDEBAR_W, marginTop: isMobile ? 56 : 0, padding: isMobile ? '0.85rem' : '1.25rem', minWidth: 0, overflowX: 'hidden' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          {erro && (
            <div className="no-print" style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '0.75rem 1rem', borderRadius: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <AlertCircle size={18} />
              <span style={{ flex: 1, minWidth: 0 }}>{erro}</span>
              <button onClick={carregar} style={btnStyle(colors.dangerDark, '#b91c1c', { fontSize: '0.8rem' })}>Tentar novamente</button>
            </div>
          )}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: '1rem' }}>
              <div style={{ width: 44, height: 44, border: '4px solid ' + colors.primary, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ color: colors.muted }}>Carregando dados...</p>
            </div>
          ) : (
            <div key={pagina} className="animate-fade-in">
              {renderPagina()}
            </div>
          )}
        </div>
      </main>

      {confirmarPagModal && servicoConf && (
        <Modal onClose={() => setConfirmarPagModal(null)}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Confirmar Pagamento</h3>
            <button onClick={() => setConfirmarPagModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.muted }}><X size={19} /></button>
          </div>
          <div style={{ padding: '0.8rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', marginBottom: '1.1rem' }}>
            {[{ l: 'Cliente', v: servicoConf.nome_proprietario }, { l: 'Placa', v: servicoConf.placa, mono: true }, { l: 'Valor', v: formatCurrency(servicoConf.preco_lavagem), bold: true, color: colors.primary }].map(({ l, v, mono, bold, color }) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.38rem', fontSize: '0.87rem' }}>
                <span style={{ color: colors.muted }}>{l}:</span>
                <span style={{ fontFamily: mono ? 'monospace' : 'inherit', fontWeight: bold ? 700 : 500, color: color || colors.dark }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.45rem' }}>Forma de Pagamento</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                {[{ id: 'dinheiro', label: 'Dinheiro', Icon: DollarSign }, { id: 'pix', label: 'Pix', Icon: QrCode }].map(({ id, label, Icon }) => (
                  <button key={id} onClick={() => setFormaPagConf(id)} style={{ ...toggleCardStyle(formaPagConf === id), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem' }}>
                    <Icon size={17} style={{ color: formaPagConf === id ? colors.primary : '#94a3b8' }} /><span style={{ fontWeight: 600, fontSize: '0.87rem' }}>{label}</span>
                  </button>
                ))}
              </div>
            </div>
            {formaPagConf === 'pix' && config && (
              <div style={{ padding: '0.75rem', backgroundColor: '#f0f9ff', border: '1px solid ' + colors.blueBorder, borderRadius: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.6rem' }}>
                  <QrCode size={14} style={{ color: colors.primary }} />
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: colors.dark }}>Pagamento via Pix</span>
                </div>
                {config.qrcode_pix_url ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ padding: '0.5rem', backgroundColor: '#fff', borderRadius: '0.5rem', border: '1px solid ' + colors.border, display: 'flex', justifyContent: 'center' }}>
                      <img src={config.qrcode_pix_url} alt="QR Code Pix" style={{ maxWidth: '160px', maxHeight: '160px', objectFit: 'contain' }} />
                    </div>
                    {config.chave_pix && (
                      <div style={{ width: '100%' }}>
                        <div style={{ fontSize: '0.7rem', color: colors.muted, marginBottom: '0.2rem', fontWeight: 600 }}>Chave Pix:</div>
                        <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                          <div style={{ flex: 1, padding: '0.4rem 0.6rem', backgroundColor: '#f8fafc', borderRadius: '0.4rem', fontFamily: 'monospace', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: colors.dark }}>
                            {config.chave_pix}
                          </div>
                          <button onClick={async () => { try { await navigator.clipboard.writeText(config.chave_pix); showToast('Chave Pix copiada!'); } catch {} }} style={btnStyle(colors.primary, colors.primaryDark, { padding: '0.4rem 0.5rem', fontSize: '0.72rem' })}>
                            <Copy size={12} /> Copiar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '0.5rem', color: colors.muted, fontSize: '0.78rem' }}>
                    <p>QR Code nao configurado</p>
                  </div>
                )}
              </div>
            )}
            {formaPagConf === 'dinheiro' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.25rem' }}>Valor Recebido</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: colors.muted, fontWeight: 600 }}>R$</span>
                  <Input type="number" value={valorRecConf} onChange={(e) => setValorRecConf(e.target.value)} style={{ paddingLeft: '3rem', fontFamily: 'monospace', fontSize: '1.05rem' }} placeholder="0,00" />
                </div>
                {trocoConf !== null && (
                  <div style={{ marginTop: '0.55rem', padding: '0.6rem', borderRadius: '0.5rem', backgroundColor: trocoConf >= 0 ? '#dcfce7' : '#fee2e2', color: trocoConf >= 0 ? '#166534' : '#991b1b' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{trocoConf >= 0 ? 'Troco:' : 'Valor insuficiente:'}</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 700, fontFamily: 'monospace' }}>{trocoConf >= 0 ? formatCurrency(trocoConf) : formatCurrency(Math.abs(trocoConf))}</div>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={handleConfirmarPagamentoSubmit}
              disabled={formaPagConf === 'dinheiro' && (!valorRecConf || (trocoConf !== null && trocoConf < 0))}
              style={btnStyle(colors.success, colors.successDark, {
                width: '100%', padding: '0.75rem', justifyContent: 'center',
                opacity: (formaPagConf === 'dinheiro' && (!valorRecConf || (trocoConf !== null && trocoConf < 0))) ? 0.5 : 1,
              })}
            >
              <Check size={17} /> Confirmar Pagamento
            </button>
          </div>
        </Modal>
      )}

      {pagamentoParcialModal && (
        <Modal onClose={() => setPagamentoParcialModal(null)} maxWidth="24rem">
          <div style={{ textAlign: 'center', marginBottom: '1.2rem' }}>
            <div style={{ width: 52, height: 52, backgroundColor: '#fef3c7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.8rem' }}>
              <AlertCircle size={26} style={{ color: colors.warning }} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Pagamento Incompleto</h3>
          </div>
          <div style={{ padding: '0.8rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.87rem' }}>
              <span style={{ color: colors.muted }}>Valor cobrado:</span>
              <span style={{ fontWeight: 600 }}>{formatCurrency(pagamentoParcialModal.preco)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.87rem' }}>
              <span style={{ color: colors.muted }}>Valor recebido:</span>
              <span style={{ fontWeight: 600 }}>{formatCurrency(pagamentoParcialModal.valorRecebido)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.87rem' }}>
              <span style={{ color: colors.muted }}>Diferenca:</span>
              <span style={{ fontWeight: 700, color: colors.danger }}>{formatCurrency(pagamentoParcialModal.preco - pagamentoParcialModal.valorRecebido)}</span>
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: colors.darkMid, marginBottom: '1rem', textAlign: 'center' }}>Deseja registrar mesmo assim?<br />O servico ficara como PENDENTE.</p>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button onClick={() => setPagamentoParcialModal(null)} style={btnStyle('#e2e8f0', '#cbd5e1', { flex: 1, justifyContent: 'center', color: '#475569' })}>Cancelar</button>
            <button
              onClick={async () => {
                setSalvando(true);
                try {
                  await handleRegistrarServico({ pagamentoParcial: pagamentoParcialModal });
                  setPagamentoParcialModal(null);
                } catch { showToast('Erro ao registrar servico.', 'error'); }
                setSalvando(false);
              }}
              disabled={salvando}
              style={btnStyle(colors.warning, '#d97706', { flex: 1, justifyContent: 'center', opacity: salvando ? 0.7 : 1 })}
            >
              {salvando ? <><Spinner size={15} /> Salvando...</> : 'Confirmar mesmo assim'}
            </button>
          </div>
        </Modal>
      )}

      {resetConfirm && (
        <Modal onClose={() => setResetConfirm(false)} maxWidth="22rem">
          <div style={{ textAlign: 'center', marginBottom: '1.2rem' }}>
            <div style={{ width: 52, height: 52, backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.8rem' }}>
              <AlertCircle size={26} style={{ color: colors.danger }} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Resetar Todos os Dados</h3>
            <p style={{ color: colors.muted, marginTop: '0.35rem', fontSize: '0.86rem' }}>Apagara todos os carros e servicos. Nao pode ser desfeito!</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button onClick={() => setResetConfirm(false)} style={btnStyle('#e2e8f0', '#cbd5e1', { flex: 1, justifyContent: 'center', color: '#475569' })}>Cancelar</button>
            <button onClick={handleReset} disabled={salvando} style={btnStyle(colors.danger, colors.dangerDark, { flex: 1, justifyContent: 'center', opacity: salvando ? 0.7 : 1 })}>
              {salvando ? <><Spinner size={15} /> Resetando...</> : 'Resetar'}
            </button>
          </div>
        </Modal>
      )}

      <Toast toast={toastMsg} />
    </div>
  );
}

function App() {
  const [usuario, setUsuario] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUsuario(session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUsuario(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => { await supabase.auth.signOut(); setUsuario(null); };

  return (
    <>
      <style>{GLOBAL_STYLES}</style>
      {authLoading ? (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, gap: '1rem', flexDirection: 'column', color: colors.muted }}>
          <Loader size={38} style={{ animation: 'spin 1s linear infinite' }} /><span style={{ fontSize: '0.9rem' }}>Carregando...</span>
        </div>
      ) : !usuario ? (
        <TelaAuth />
      ) : (
        <AppPrincipal usuario={usuario} onLogout={handleLogout} />
      )}
    </>
  );
}

export default App;
