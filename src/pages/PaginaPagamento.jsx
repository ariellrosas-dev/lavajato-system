import { useState, useMemo } from 'react';
import {
  Car, Clock, Check, DollarSign, QrCode, Search,
  Copy, X
} from 'lucide-react';
import { colors, cardStyle, btnStyle, toggleCardStyle, badgeStyle } from '../utils/styles';
import { formatCurrency } from '../utils/formatters';
import { Input, Spinner } from '../components';

export function PaginaPagamento({ carros, servicos, tiposLavagem, config, onRegistrar, toast, isMobile, isTablet }) {
  const [busca, setBusca] = useState('');
  const [carroSelecionado, setCarroSelecionado] = useState(null);
  const [tipoLavagem, setTipoLavagem] = useState(null);
  const [formaPagamento, setFormaPagamento] = useState('dinheiro');
  const [statusPagamento, setStatusPagamento] = useState('pago');
  const [valorRecebido, setValorRecebido] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [pixCopiado, setPixCopiado] = useState(false);

  const carrosFiltrados = useMemo(() => {
    if (!busca) return carros;
    const b = busca.toLowerCase();
    return carros.filter((c) => c.placa.toLowerCase().includes(b) || c.nome.toLowerCase().includes(b));
  }, [carros, busca]);

  const carrosOcupadosHoje = useMemo(() => {
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
    const fimHoje = inicioHoje + 86400000;
    const map = new Map();
    servicos
      .filter((s) => { const t = new Date(s.data_hora).getTime(); return t >= inicioHoje && t < fimHoje; })
      .forEach((s) => { if (!map.has(s.carro_id)) map.set(s.carro_id, { status: s.status }); });
    return map;
  }, [servicos]);

  const trocoForm = useMemo(() => {
    if (!tipoLavagem || !valorRecebido) return null;
    const tipo = tiposLavagem.find((t) => t.id === tipoLavagem);
    return tipo ? parseFloat(valorRecebido) - tipo.preco : null;
  }, [tipoLavagem, valorRecebido, tiposLavagem]);

  const copiarChavePix = async () => {
    if (!config.chave_pix) return;
    try {
      await navigator.clipboard.writeText(config.chave_pix);
      setPixCopiado(true);
      toast('Chave Pix copiada!');
      setTimeout(() => setPixCopiado(false), 2000);
    } catch { toast('Erro ao copiar chave', 'error'); }
  };

  const handleRegistrar = async () => {
    if (!carroSelecionado || !tipoLavagem) { toast('Selecione carro e tipo de lavagem', 'error'); return; }
    const tipo = tiposLavagem.find((t) => t.id === tipoLavagem);
    let valorRec = null, troco = null, statusFinal = statusPagamento;
    if (statusPagamento === 'pago' && formaPagamento === 'dinheiro') {
      valorRec = parseFloat(valorRecebido) || 0;
      troco = Math.max(0, valorRec - tipo.preco);
      if (valorRec < tipo.preco) {
        setSalvando(true);
        try {
          await onRegistrar({
            pagamentoParcial: { carro: carroSelecionado, tipo: tipoLavagem, preco: tipo.preco, valorRecebido: valorRec, forma: formaPagamento },
          });
          setCarroSelecionado(null); setTipoLavagem(null); setFormaPagamento('dinheiro');
          setStatusPagamento('pago'); setValorRecebido('');
        } catch { toast('Erro ao registrar servico.', 'error'); }
        setSalvando(false);
        return;
      }
    }
    setSalvando(true);
    try {
      await onRegistrar({
        carro_id: carroSelecionado.id, nome_proprietario: carroSelecionado.nome,
        modelo: carroSelecionado.modelo, placa: carroSelecionado.placa,
        tipo_lavagem: tipoLavagem, preco_lavagem: tipo.preco,
        forma_pagamento: statusFinal === 'pago' ? formaPagamento : 'dinheiro',
        valor_recebido: valorRec, troco, status: statusFinal,
        data_hora: new Date().toISOString(),
        data_pagamento: statusFinal === 'pago' ? new Date().toISOString() : null,
      });
      toast(statusFinal === 'pago' ? 'Servico registrado!' : 'Aguardando pagamento', statusFinal === 'pago' ? 'success' : 'warning');
      setCarroSelecionado(null); setTipoLavagem(null); setFormaPagamento('dinheiro');
      setStatusPagamento('pago'); setValorRecebido('');
    } catch { toast('Erro ao registrar servico.', 'error'); }
    setSalvando(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: isMobile ? '1.4rem' : '1.75rem', fontWeight: 700, color: colors.dark }}>Registrar Servico</h2>
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={cardStyle()}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: colors.dark }}>
              <Search size={16} style={{ color: colors.primary }} /> Selecionar Carro
            </h3>
            <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
              <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <Input placeholder="Buscar por placa ou nome..." value={busca} onChange={(e) => setBusca(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr 1fr', gap: '0.5rem', maxHeight: '20rem', overflowY: 'auto' }}>
              {carrosFiltrados.length === 0 ? (
                <p style={{ gridColumn: '1 / -1', color: colors.muted, textAlign: 'center', padding: '1rem', fontSize: '0.85rem' }}>Nenhum carro encontrado</p>
              ) : carrosFiltrados.map((c, idx) => {
                const servicoHoje = carrosOcupadosHoje.get(c.id);
                const ocupado = !!servicoHoje;
                const isPago = servicoHoje?.status === 'pago';
                const isSelected = carroSelecionado?.id === c.id;
                return (
                  <button key={c.id} onClick={() => !ocupado && setCarroSelecionado(c)} style={{
                    textAlign: 'left', padding: '0.65rem', borderRadius: '0.6rem',
                    border: '2px solid ' + (isSelected ? colors.primary : ocupado ? (isPago ? '#86efac' : '#fcd34d') : colors.border),
                    backgroundColor: isSelected ? colors.blueLighter : ocupado ? (isPago ? '#f0fdf4' : '#fffbeb') : colors.surface,
                    cursor: ocupado ? 'not-allowed' : 'pointer', fontFamily: 'inherit', width: '100%', transition: 'all 0.15s',
                  }}>
                    <div style={{ fontSize: '0.65rem', color: colors.muted, fontWeight: 600, marginBottom: '0.2rem' }}>#{idx + 1}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.3rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.82rem', color: ocupado ? colors.darkLight : colors.dark, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.nome}</span>
                      {ocupado && <span style={{ flexShrink: 0, padding: '0.1rem 0.4rem', borderRadius: '9999px', fontSize: '0.65rem', fontWeight: 700, backgroundColor: isPago ? '#dcfce7' : '#fef9c3', color: isPago ? '#166534' : '#854d0e' }}>{isPago ? 'Pago' : 'Pendente'}</span>}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: colors.muted, marginTop: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.modelo}</div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem', color: colors.dark, marginTop: '0.1rem' }}>{c.placa}</div>
                    <div style={{ fontSize: '0.65rem', marginTop: '0.2rem', color: c.tamanho === 'grande' ? '#92400e' : '#166534' }}>{c.tamanho === 'grande' ? 'Grande' : 'Normal'}</div>
                  </button>
                );
              })}
            </div>
            {carroSelecionado && (
              <div style={{ marginTop: '0.65rem', padding: '0.8rem', backgroundColor: colors.blueLighter, border: '1px solid ' + colors.blueBorder, borderRadius: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div style={{ width: 38, height: 38, backgroundColor: '#e0f2fe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Car size={19} style={{ color: colors.primary }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{carroSelecionado.nome}</div>
                    <div style={{ color: colors.muted, fontSize: '0.78rem' }}>{carroSelecionado.modelo} &middot; <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{carroSelecionado.placa}</span></div>
                  </div>
                  <button onClick={() => setCarroSelecionado(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.danger, padding: '0.2rem', flexShrink: 0 }}><X size={17} /></button>
                </div>
              </div>
            )}
          </div>

          <div style={cardStyle()}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.8rem', color: colors.dark }}>Tipo de Lavagem</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              {tiposLavagem.map((tipo) => {
                const Ic = tipo.icon;
                const ativo = tipoLavagem === tipo.id;
                return (
                  <button key={tipo.id} onClick={() => setTipoLavagem(tipo.id)} style={{ ...toggleCardStyle(ativo), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
                    <Ic size={30} style={{ color: ativo ? colors.primary : '#94a3b8' }} />
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', textAlign: 'center' }}>{tipo.label}</div>
                    <div style={{ fontWeight: 700, color: colors.primary, fontSize: '0.95rem' }}>{formatCurrency(tipo.preco)}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={cardStyle()}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.8rem', color: colors.dark }}>Forma de Pagamento</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              {[{ id: 'dinheiro', label: 'Dinheiro', Icon: DollarSign }, { id: 'pix', label: 'Pix', Icon: QrCode }].map(({ id, label, Icon }) => {
                const ativo = formaPagamento === id;
                return (
                  <button key={id} onClick={() => setFormaPagamento(id)} style={{ ...toggleCardStyle(ativo), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem' }}>
                    <Icon size={19} style={{ color: ativo ? colors.primary : '#94a3b8' }} /><span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {formaPagamento === 'pix' && statusPagamento === 'pago' && (
            <div style={cardStyle()}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.8rem', color: colors.dark, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <QrCode size={16} style={{ color: colors.primary }} /> Pagamento via Pix
              </h3>
              {config.qrcode_pix_url ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.75rem', border: '1px solid ' + colors.border, display: 'flex', justifyContent: 'center' }}>
                    <img src={config.qrcode_pix_url} alt="QR Code Pix" style={{ maxWidth: '180px', maxHeight: '180px', objectFit: 'contain' }} />
                  </div>
                  {config.chave_pix && (
                    <div style={{ width: '100%' }}>
                      <div style={{ fontSize: '0.75rem', color: colors.muted, marginBottom: '0.3rem', fontWeight: 600 }}>Chave Pix:</div>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <div style={{ flex: 1, padding: '0.5rem 0.75rem', backgroundColor: '#f1f5f9', borderRadius: '0.4rem', fontFamily: 'monospace', fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: colors.dark }}>{config.chave_pix}</div>
                        <button onClick={copiarChavePix} style={btnStyle(colors.primary, colors.primaryDark, { padding: '0.5rem 0.65rem', fontSize: '0.8rem' })}><Copy size={14} /> {pixCopiado ? 'Copiado!' : 'Copiar'}</button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '1.5rem 1rem', color: colors.muted, fontSize: '0.85rem' }}>
                  <QrCode size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.3 }} /><p>Configure o QR Code do Pix na aba Configuracoes</p>
                </div>
              )}
            </div>
          )}

          <div style={cardStyle()}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.8rem', color: colors.dark }}>Status do Pagamento</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              {[{ id: 'pago', label: 'Pago agora', Icon: Check, color: colors.success, lightBg: colors.greenLighter }, { id: 'pendente', label: 'Pagar depois', Icon: Clock, color: colors.warning, lightBg: colors.yellowLighter }].map(({ id, label, Icon, color, lightBg }) => {
                const ativo = statusPagamento === id;
                return (
                  <button key={id} onClick={() => setStatusPagamento(id)} style={{ ...toggleCardStyle(ativo, color, lightBg), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem' }}>
                    <Icon size={17} style={{ color: ativo ? color : '#94a3b8' }} /><span style={{ fontWeight: 600, fontSize: '0.82rem' }}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {statusPagamento === 'pago' && formaPagamento === 'dinheiro' && (
            <div style={cardStyle()}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.8rem', color: colors.dark }}>Valor Recebido</h3>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: colors.muted, fontWeight: 600 }}>R$</span>
                <Input type="number" value={valorRecebido} onChange={(e) => setValorRecebido(e.target.value)} style={{ paddingLeft: '3rem', fontFamily: 'monospace', fontSize: '1.1rem' }} placeholder="0,00" />
              </div>
              {trocoForm !== null && (
                <div style={{ marginTop: '0.6rem', padding: '0.7rem', borderRadius: '0.5rem', backgroundColor: trocoForm >= 0 ? '#dcfce7' : '#fee2e2', color: trocoForm >= 0 ? '#166534' : '#991b1b' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{trocoForm >= 0 ? 'Troco:' : 'Valor faltando:'}</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'monospace' }}>{trocoForm >= 0 ? formatCurrency(trocoForm) : formatCurrency(Math.abs(trocoForm))}</div>
                </div>
              )}
            </div>
          )}

          {carroSelecionado && tipoLavagem && (
            <div style={{ ...cardStyle(), backgroundColor: '#f8fafc' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.7rem', color: colors.dark }}>Resumo</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.38rem' }}>
                {[{ l: 'Veiculo', v: carroSelecionado.nome + ' (' + carroSelecionado.placa + ')' }, { l: 'Lavagem', v: tiposLavagem.find((t) => t.id === tipoLavagem)?.label }, { l: 'Forma', v: formaPagamento === 'dinheiro' ? 'Dinheiro' : 'Pix' }].map(({ l, v }) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.83rem' }}><span style={{ color: colors.muted }}>{l}:</span><span style={{ fontWeight: 500, textAlign: 'right', wordBreak: 'break-word' }}>{v}</span></div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.83rem' }}><span style={{ color: colors.muted }}>Valor:</span><span style={{ fontWeight: 700, color: colors.primary, fontSize: '1.05rem' }}>{formatCurrency(tiposLavagem.find((t) => t.id === tipoLavagem)?.preco)}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.83rem' }}><span style={{ color: colors.muted }}>Status:</span><span style={badgeStyle(statusPagamento === 'pago' ? 'success' : 'warning')}>{statusPagamento === 'pago' ? 'Pago' : 'Pendente'}</span></div>
              </div>
            </div>
          )}

          <button onClick={handleRegistrar} disabled={!carroSelecionado || !tipoLavagem || salvando}
            style={btnStyle(colors.success, colors.successDark, { width: '100%', padding: '0.85rem', justifyContent: 'center', fontSize: '1rem', opacity: (!carroSelecionado || !tipoLavagem || salvando) ? 0.5 : 1 })}
            className="no-print">
            {salvando ? <><Spinner /> Salvando...</> : <><Check size={20} /> Registrar Servico</>}
          </button>
        </div>
      </div>
    </div>
  );
}
