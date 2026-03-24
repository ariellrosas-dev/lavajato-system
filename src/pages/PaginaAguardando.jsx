import { useState, useMemo } from 'react';
import { Check, Trash2, Clock, Calendar, QrCode, Copy } from 'lucide-react';
import { colors, cardStyle, btnStyle, badgeStyle } from '../utils/styles';
import { formatCurrency, formatDateTime, formatTimeAgo } from '../utils/formatters';

export function PaginaAguardando({
  servicos,
  tiposLavagem,
  config,
  onConfirmarPagamento,
  onCancelarServico,
  toast,
  isMobile,
  isTablet,
}) {
  const pendentes = useMemo(() => servicos.filter((s) => s.status === 'pendente'), [servicos]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: isMobile ? '1.4rem' : '1.75rem', fontWeight: 700, color: colors.dark }}>
          Aguardando Pagamento
        </h2>
        {pendentes.length > 0 && (
          <span style={{ ...badgeStyle('danger'), fontSize: '0.85rem' }}>
            {pendentes.length} pendente{pendentes.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {pendentes.length === 0 ? (
        <div style={{ ...cardStyle(), textAlign: 'center', padding: '4rem 1rem' }}>
          <Check size={60} style={{ margin: '0 auto 1rem', color: colors.success, opacity: 0.4 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: colors.darkLight }}>
            Nenhum pagamento pendente!
          </h3>
          <p style={{ color: colors.muted, marginTop: '0.35rem' }}>Tudo em dia.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(3, 1fr)',
            gap: '1rem',
          }}
        >
          {pendentes.map((s) => (
            <PendenteCard
              key={s.id}
              servico={s}
              tiposLavagem={tiposLavagem}
              config={config}
              onConfirmarPagamento={onConfirmarPagamento}
              onCancelarServico={onCancelarServico}
              toast={toast}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PendenteCard({ servico: s, tiposLavagem, config, onConfirmarPagamento, onCancelarServico, toast }) {
  const tipoLabel = tiposLavagem.find((t) => t.id === s.tipo_lavagem)?.label || s.tipo_lavagem;
  const [pixCopiado, setPixCopiado] = useState(false);

  const copiarChavePix = async () => {
    if (!config?.chave_pix) return;
    try {
      await navigator.clipboard.writeText(config.chave_pix);
      setPixCopiado(true);
      toast('Chave Pix copiada!');
      setTimeout(() => setPixCopiado(false), 2000);
    } catch { toast('Erro ao copiar chave', 'error'); }
  };

  return (
    <div style={cardStyle()}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '0.65rem',
          gap: '0.5rem',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h4
            style={{
              fontWeight: 700,
              fontSize: '0.98rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {s.nome_proprietario}
          </h4>
          <p style={{ color: colors.muted, fontSize: '0.82rem' }}>{s.modelo}</p>
          <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.88rem', color: colors.dark }}>
            {s.placa}
          </p>
        </div>
        <span style={badgeStyle('warning')}>Pendente</span>
      </div>

      <div
        style={{
          fontSize: '0.75rem',
          color: colors.muted,
          marginBottom: '0.65rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.3rem',
          flexWrap: 'wrap',
        }}
      >
        <Calendar size={12} /> {formatDateTime(s.data_hora)} &middot; {formatTimeAgo(s.data_hora)}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.6rem',
          backgroundColor: '#f8fafc',
          borderRadius: '0.5rem',
          marginBottom: '0.75rem',
        }}
      >
        <span style={{ color: colors.darkLight, fontSize: '0.82rem' }}>{tipoLabel}</span>
        <span style={{ fontWeight: 700, color: colors.primary }}>{formatCurrency(s.preco_lavagem)}</span>
      </div>

      {s.forma_pagamento === 'pix' && config && (
        <div style={{ marginBottom: '0.75rem', padding: '0.75rem', backgroundColor: '#f0f9ff', border: '1px solid ' + colors.blueBorder, borderRadius: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.6rem' }}>
            <QrCode size={14} style={{ color: colors.primary }} />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: colors.dark }}>Pagamento via Pix</span>
          </div>
          {config.qrcode_pix_url ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
              <div style={{ padding: '0.5rem', backgroundColor: '#fff', borderRadius: '0.5rem', border: '1px solid ' + colors.border, display: 'flex', justifyContent: 'center' }}>
                <img src={config.qrcode_pix_url} alt="QR Code Pix" style={{ maxWidth: '140px', maxHeight: '140px', objectFit: 'contain' }} />
              </div>
              {config.chave_pix && (
                <div style={{ width: '100%' }}>
                  <div style={{ fontSize: '0.7rem', color: colors.muted, marginBottom: '0.2rem', fontWeight: 600 }}>Chave Pix:</div>
                  <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                    <div style={{ flex: 1, padding: '0.4rem 0.6rem', backgroundColor: '#f8fafc', borderRadius: '0.4rem', fontFamily: 'monospace', fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: colors.dark }}>
                      {config.chave_pix}
                    </div>
                    <button onClick={copiarChavePix} style={btnStyle(colors.primary, colors.primaryDark, { padding: '0.4rem 0.5rem', fontSize: '0.72rem' })}>
                      <Copy size={12} /> {pixCopiado ? 'OK' : 'Copiar'}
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

      <div style={{ display: 'flex', gap: '0.5rem' }} className="no-print">
        <button
          onClick={() => onConfirmarPagamento(s)}
          style={btnStyle(colors.success, colors.successDark, { flex: 1, justifyContent: 'center', fontSize: '0.83rem' })}
        >
          <Check size={14} /> Confirmar
        </button>
        <button
          onClick={() => onCancelarServico(s.id)}
          style={btnStyle(colors.danger, colors.dangerDark, { padding: '0.5rem 0.7rem' })}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
