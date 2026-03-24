import { formatCurrency, formatDateTime } from '../utils/formatters';

export function RelatorioPDF({ servicos, stats, filtroInicio, filtroFim, carros, config, tiposLavagem }) {
  const agora = new Date().toLocaleString('pt-BR');
  const periodo =
    filtroInicio || filtroFim
      ? (filtroInicio || 'inicio') + ' ate ' + (filtroFim || 'hoje')
      : 'Todos os registros';

  const tiposStats = Object.entries(stats.porTipo).filter(([, v]) => v.count > 0);

  const statCards = [
    { label: 'Faturamento Total', value: formatCurrency(stats.faturamento), color: '#0ea5e9' },
    { label: 'Total de Servicos', value: stats.total },
    { label: 'Pendentes', value: stats.pendentes, color: stats.pendentes > 0 ? '#ef4444' : '#22c55e' },
    ...tiposStats.map(([, val]) => ({ label: val.label, value: val.count + ' - ' + formatCurrency(val.total) })),
    { label: 'Recebido em Dinheiro', value: formatCurrency(stats.dinheiro), color: '#22c55e' },
    { label: 'Recebido em Pix', value: formatCurrency(stats.pix), color: '#0ea5e9' },
    { label: 'Carros Cadastrados', value: carros.length },
  ];

  return (
    <div id="relatorio-pdf" style={{ display: 'none' }}>
      <div style={{ borderBottom: '2px solid #0ea5e9', paddingBottom: '12px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0ea5e9', margin: 0 }}>
              {config?.nome_estabelecimento || 'Lava Jato'}
            </h1>
            <h2 style={{ fontSize: '14px', fontWeight: 'normal', color: '#475569', margin: '4px 0 0' }}>
              Relatorio de Vendas
            </h2>
          </div>
          <div style={{ textAlign: 'right', fontSize: '11px', color: '#64748b' }}>
            <div><strong>Periodo:</strong> {periodo}</div>
            <div><strong>Emitido em:</strong> {agora}</div>
            <div><strong>Total de registros:</strong> {servicos.length}</div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map(({ label, value, color }) => (
          <div key={label} className="stat-box">
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={color ? { color } : {}}>{value}</div>
          </div>
        ))}
      </div>

      <table>
        <thead>
          <tr>
            {['#', 'Data/Hora', 'Proprietario', 'Placa', 'Modelo', 'Tipo de Servico', 'Valor', 'Forma Pgto.', 'Valor Recebido', 'Troco', 'Status'].map((h) => (
              <th key={h} style={{ textAlign: ['Valor', 'Valor Recebido', 'Troco'].includes(h) ? 'right' : 'left' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {servicos.map((s, i) => {
            const tipoLabel = tiposLavagem?.find((t) => t.id === s.tipo_lavagem)?.label || s.tipo_lavagem;
            return (
              <tr key={s.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                <td style={{ color: '#94a3b8', width: '30px' }}>{i + 1}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(s.data_hora)}</td>
                <td>{s.nome_proprietario}</td>
                <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{s.placa}</td>
                <td>{s.modelo}</td>
                <td>{tipoLabel}</td>
                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{formatCurrency(s.preco_lavagem)}</td>
                <td style={{ textTransform: 'capitalize' }}>{s.forma_pagamento}</td>
                <td style={{ textAlign: 'right' }}>{s.valor_recebido ? formatCurrency(s.valor_recebido) : '\u2014'}</td>
                <td style={{ textAlign: 'right' }}>{s.troco ? formatCurrency(s.troco) : '\u2014'}</td>
                <td>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontSize: '9px',
                      fontWeight: 'bold',
                      backgroundColor: s.status === 'pago' ? '#dcfce7' : '#fef9c3',
                      color: s.status === 'pago' ? '#166534' : '#854d0e',
                    }}
                  >
                    {s.status === 'pago' ? 'Pago' : 'Pendente'}
                  </span>
                </td>
              </tr>
            );
          })}
          {servicos.length === 0 && (
            <tr>
              <td colSpan={11} style={{ textAlign: 'center', color: '#94a3b8', padding: '16px' }}>
                Nenhum servico no periodo selecionado
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr style={{ backgroundColor: '#f1f5f9', fontWeight: 'bold' }}>
            <td colSpan={6} style={{ textAlign: 'right' }}>TOTAL GERAL:</td>
            <td style={{ textAlign: 'right', color: '#0ea5e9' }}>{formatCurrency(stats.faturamento)}</td>
            <td colSpan={4}>
              {stats.total} servicos pagos {'\u00b7'} {stats.pendentes} pendente{stats.pendentes !== 1 ? 's' : ''}
            </td>
          </tr>
        </tfoot>
      </table>

      <div
        style={{
          marginTop: '16px',
          paddingTop: '8px',
          borderTop: '1px solid #e2e8f0',
          fontSize: '9px',
          color: '#94a3b8',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span>Gerado automaticamente pelo Sistema {config?.nome_estabelecimento || 'Lava Jato'}</span>
        <span>{agora}</span>
      </div>
    </div>
  );
}
