import { useMemo } from 'react';
import { Printer, Filter, BarChart3 } from 'lucide-react';
import { colors, cardStyle, btnStyle, badgeStyle } from '../utils/styles';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { Input } from '../components';

export function PaginaDashboard({
  servicos,
  servicosFiltrados,
  tiposLavagem,
  carros,
  filtroInicio,
  filtroFim,
  onFiltroInicioChange,
  onFiltroFimChange,
  onExportarPDF,
  isMobile,
  isTablet,
}) {
  const stats = useMemo(() => {
    const pagos = servicosFiltrados.filter((s) => s.status === 'pago');
    const porTipo = {};
    tiposLavagem.forEach((t) => {
      porTipo[t.id] = { label: t.label, count: 0, total: 0 };
    });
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
      dinheiro: pagos
        .filter((s) => s.forma_pagamento === 'dinheiro')
        .reduce((a, s) => a + parseFloat(s.preco_lavagem), 0),
      pix: pagos
        .filter((s) => s.forma_pagamento === 'pix')
        .reduce((a, s) => a + parseFloat(s.preco_lavagem), 0),
    };
  }, [servicosFiltrados, tiposLavagem]);

  const previsaoDia = useMemo(() => {
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString();
    const fimHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1).toISOString();
    const sh = servicos.filter((s) => s.data_hora >= inicioHoje && s.data_hora < fimHoje);
    const realizado = sh.filter((s) => s.status === 'pago').reduce((a, s) => a + parseFloat(s.preco_lavagem), 0);
    const pendente = sh.filter((s) => s.status === 'pendente').reduce((a, s) => a + parseFloat(s.preco_lavagem), 0);
    return { realizado, pendente, total: realizado + pendente };
  }, [servicos]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="no-print" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ fontSize: isMobile ? '1.4rem' : '1.75rem', fontWeight: 700, color: colors.dark }}>
          Dashboard
        </h2>
        <button onClick={onExportarPDF} style={btnStyle(colors.primary, colors.primaryDark)}>
          <Printer size={16} /> Exportar PDF
        </button>
      </div>

      <FiltroPeriodo
        filtroInicio={filtroInicio}
        filtroFim={filtroFim}
        onFiltroInicioChange={onFiltroInicioChange}
        onFiltroFimChange={onFiltroFimChange}
      />

      <PrevisaoDoDia previsaoDia={previsaoDia} />

      <StatsGrid stats={stats} tiposLavagem={tiposLavagem} isMobile={isMobile} isTablet={isTablet} />

      <HistoricoServicos servicosFiltrados={servicosFiltrados} tiposLavagem={tiposLavagem} />
    </div>
  );
}

function FiltroPeriodo({ filtroInicio, filtroFim, onFiltroInicioChange, onFiltroFimChange }) {
  return (
    <div style={cardStyle()} className="no-print">
      <h3
        style={{
          fontSize: '0.92rem',
          fontWeight: 600,
          marginBottom: '0.7rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
        }}
      >
        <Filter size={15} style={{ color: colors.primary }} /> Filtrar por Periodo
      </h3>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
        {[
          { label: 'De', val: filtroInicio, set: onFiltroInicioChange },
          { label: 'Ate', val: filtroFim, set: onFiltroFimChange },
        ].map(({ label, val, set }) => (
          <div key={label} style={{ flex: '1 1 120px', minWidth: 110 }}>
            <label style={{ display: 'block', fontSize: '0.72rem', color: colors.muted, marginBottom: '0.2rem' }}>
              {label}
            </label>
            <Input type="date" value={val} onChange={(e) => set(e.target.value)} style={{ fontSize: '0.83rem' }} />
          </div>
        ))}
        <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
          <button onClick={() => {}} style={btnStyle(colors.primary, colors.primaryDark, { fontSize: '0.83rem' })}>
            Filtrar
          </button>
          <button
            onClick={() => { onFiltroInicioChange(''); onFiltroFimChange(''); }}
            style={btnStyle('#e2e8f0', '#cbd5e1', { color: '#475569', fontSize: '0.83rem' })}
          >
            Limpar
          </button>
        </div>
      </div>
    </div>
  );
}

function PrevisaoDoDia({ previsaoDia }) {
  return (
    <div style={{ ...cardStyle(), background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#fff' }}>
      <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.65rem' }}>Previsao do Dia</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
            <span style={{ opacity: 0.9 }}>Realizado:</span>
            <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{formatCurrency(previsaoDia.realizado)}</span>
          </div>
          <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                backgroundColor: '#fff',
                borderRadius: '4px',
                width: (previsaoDia.total > 0 ? (previsaoDia.realizado / previsaoDia.total) * 100 : 0) + '%',
                transition: 'width 0.5s',
              }}
            />
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
            <span style={{ opacity: 0.9 }}>Pendente:</span>
            <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{formatCurrency(previsaoDia.pendente)}</span>
          </div>
          <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                backgroundColor: 'rgba(255,255,255,0.7)',
                borderRadius: '4px',
                width: (previsaoDia.total > 0 ? (previsaoDia.pendente / previsaoDia.total) * 100 : 0) + '%',
                transition: 'width 0.5s',
              }}
            />
          </div>
        </div>
        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.3)',
            paddingTop: '0.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.9 }}>Previsao:</span>
          <span style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'monospace' }}>
            {formatCurrency(previsaoDia.total)}
          </span>
        </div>
      </div>
    </div>
  );
}

function StatsGrid({ stats, tiposLavagem, isMobile, isTablet }) {
  const tiposStats = Object.entries(stats.porTipo).filter(([, v]) => v.count > 0);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr 1fr' : isTablet ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)',
        gap: '0.7rem',
      }}
    >
      <div
        style={{
          ...cardStyle(),
          background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryDark})`,
          color: '#fff',
          gridColumn: isMobile ? 'span 2' : 'span 1',
        }}
      >
        <div style={{ fontSize: '0.75rem', opacity: 0.85, marginBottom: '0.2rem' }}>Faturamento Total</div>
        <div style={{ fontSize: isMobile ? '1.25rem' : '1.45rem', fontWeight: 700, fontFamily: 'monospace', wordBreak: 'break-word' }}>
          {formatCurrency(stats.faturamento)}
        </div>
      </div>
      <div style={cardStyle()}>
        <div style={{ fontSize: '0.73rem', color: colors.muted, marginBottom: '0.2rem' }}>Total de Servicos</div>
        <div style={{ fontSize: '1.45rem', fontWeight: 700, color: colors.dark }}>{stats.total}</div>
      </div>
      <div style={cardStyle()}>
        <div style={{ fontSize: '0.73rem', color: colors.muted, marginBottom: '0.2rem' }}>Pendentes</div>
        <div style={{ fontSize: '1.45rem', fontWeight: 700, color: stats.pendentes > 0 ? colors.danger : colors.success }}>
          {stats.pendentes}
        </div>
      </div>
      <div style={cardStyle()}>
        <div style={{ fontSize: '0.73rem', color: colors.muted, marginBottom: '0.35rem' }}>Dinheiro / Pix</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
          <span style={{ fontWeight: 700, color: colors.success, fontSize: '0.92rem' }}>{formatCurrency(stats.dinheiro)}</span>
          <span style={{ fontWeight: 700, color: colors.primary, fontSize: '0.92rem' }}>{formatCurrency(stats.pix)}</span>
        </div>
      </div>
      {tiposStats.map(([key, val]) => (
        <div key={key} style={cardStyle()}>
          <div style={{ fontSize: '0.73rem', color: colors.muted, marginBottom: '0.2rem' }}>{val.label}</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: colors.dark }}>{val.count}</div>
          <div style={{ fontSize: '0.75rem', color: colors.primary, fontWeight: 600 }}>{formatCurrency(val.total)}</div>
        </div>
      ))}
    </div>
  );
}

function HistoricoServicos({ servicosFiltrados, tiposLavagem }) {
  return (
    <div style={cardStyle()}>
      <h3 style={{ fontSize: '0.98rem', fontWeight: 600, marginBottom: '0.8rem', color: colors.dark }}>
        Historico de Servicos
        {servicosFiltrados.length > 20 && (
          <span style={{ fontSize: '0.75rem', color: colors.muted, marginLeft: '0.5rem', fontWeight: 400 }}>
            (mostrando 20 de {servicosFiltrados.length})
          </span>
        )}
      </h3>
      <div style={{ overflowX: 'auto', maxHeight: '22rem', overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 580 }}>
          <thead style={{ position: 'sticky', top: 0, backgroundColor: colors.surface }}>
            <tr style={{ borderBottom: '1px solid ' + colors.border }}>
              {['Data/Hora', 'Proprietario', 'Placa', 'Tipo', 'Forma', 'Valor', 'Troco', 'Status'].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: ['Valor', 'Troco'].includes(h) ? 'right' : h === 'Status' ? 'center' : 'left',
                    padding: '0.55rem 0.7rem',
                    fontWeight: 600,
                    color: colors.darkLight,
                    fontSize: '0.76rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {servicosFiltrados.slice(0, 20).map((s) => (
              <tr key={s.id} style={{ borderBottom: '1px solid ' + colors.borderLight }}>
                <td style={{ padding: '0.55rem 0.7rem', fontSize: '0.78rem', whiteSpace: 'nowrap', color: colors.muted }}>
                  {formatDateTime(s.data_hora)}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', fontWeight: 500, fontSize: '0.83rem', whiteSpace: 'nowrap' }}>
                  {s.nome_proprietario}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', fontFamily: 'monospace', fontWeight: 700, fontSize: '0.83rem' }}>
                  {s.placa}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', fontSize: '0.83rem', whiteSpace: 'nowrap' }}>
                  {tiposLavagem.find((t) => t.id === s.tipo_lavagem)?.label}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', fontSize: '0.83rem', textTransform: 'capitalize' }}>
                  {s.forma_pagamento}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', textAlign: 'right', fontWeight: 700, fontFamily: 'monospace', fontSize: '0.83rem' }}>
                  {formatCurrency(s.preco_lavagem)}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', textAlign: 'right', fontFamily: 'monospace', color: colors.muted, fontSize: '0.83rem' }}>
                  {s.troco ? formatCurrency(s.troco) : '\u2014'}
                </td>
                <td style={{ padding: '0.55rem 0.7rem', textAlign: 'center' }}>
                  <span style={badgeStyle(s.status === 'pago' ? 'success' : 'warning')}>
                    {s.status === 'pago' ? 'Pago' : 'Pendente'}
                  </span>
                </td>
              </tr>
            ))}
            {servicosFiltrados.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: colors.muted }}>
                  Nenhum servico encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
