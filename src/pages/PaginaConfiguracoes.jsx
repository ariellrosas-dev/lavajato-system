import { useState } from 'react';
import { DollarSign, QrCode, Check, Plus, Trash2, X } from 'lucide-react';
import { colors, cardStyle, btnStyle } from '../utils/styles';
import { Input, Spinner } from '../components';

export function PaginaConfiguracoes({
  servicosTipo,
  config,
  onSaveConfig,
  onAddServicoTipo,
  onToggleServicoTipo,
  onDeleteServicoTipo,
  onUpdatePrecoServico,
  onUpdateNomeServico,
  toast,
  isMobile,
}) {
  const [formConfig, setFormConfig] = useState(config);
  const [salvandoConfig, setSalvandoConfig] = useState(false);
  const [novoServico, setNovoServico] = useState({ nome: '', preco: '' });

  const handleSalvarConfig = async () => {
    setSalvandoConfig(true);
    try {
      await onSaveConfig(formConfig);
      toast('Configuracoes salvas!');
    } catch {
      toast('Erro ao salvar configuracoes.', 'error');
    }
    setSalvandoConfig(false);
  };

  const handleAddServico = async () => {
    if (!novoServico.nome || !novoServico.preco) {
      toast('Preencha nome e preco', 'error');
      return;
    }
    try {
      await onAddServicoTipo({
        nome: novoServico.nome,
        preco: parseFloat(novoServico.preco),
        ordem: servicosTipo.length + 1,
        ativo: true,
      });
      toast('Servico adicionado!');
      setNovoServico({ nome: '', preco: '' });
    } catch {
      toast('Erro ao adicionar servico.', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: isMobile ? '1.4rem' : '1.75rem', fontWeight: 700, color: colors.dark }}>
        Configuracoes
      </h2>

      <MenuServicos
        servicosTipo={servicosTipo}
        novoServico={novoServico}
        onNovoServicoChange={setNovoServico}
        onAddServico={handleAddServico}
        onToggle={onToggleServicoTipo}
        onDelete={onDeleteServicoTipo}
        onUpdatePreco={onUpdatePrecoServico}
        onUpdateNome={onUpdateNomeServico}
        isMobile={isMobile}
      />

      <SecaoPix formConfig={formConfig} onFormConfigChange={setFormConfig} />

      <SecaoEstabelecimento formConfig={formConfig} onFormConfigChange={setFormConfig} />

      <button
        onClick={handleSalvarConfig}
        disabled={salvandoConfig}
        style={btnStyle(colors.primary, colors.primaryDark, {
          width: '100%',
          padding: '0.85rem',
          justifyContent: 'center',
          fontSize: '1rem',
          opacity: salvandoConfig ? 0.7 : 1,
        })}
      >
        {salvandoConfig ? (
          <>
            <Spinner size={18} /> Salvando...
          </>
        ) : (
          <>
            <Check size={18} /> Salvar Configuracoes
          </>
        )}
      </button>
    </div>
  );
}

function MenuServicos({ servicosTipo, novoServico, onNovoServicoChange, onAddServico, onToggle, onDelete, onUpdatePreco, onUpdateNome, isMobile }) {
  return (
    <div style={cardStyle()}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: colors.dark, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <DollarSign size={18} style={{ color: colors.primary }} /> Menu de Servicos
        </h3>
        <span style={{ fontSize: '0.75rem', color: colors.muted }}>
          {servicosTipo.filter((s) => s.ativo).length} ativos
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
        {servicosTipo.length === 0 ? (
          <p style={{ gridColumn: '1 / -1', color: colors.muted, fontSize: '0.85rem', textAlign: 'center', padding: '2rem' }}>
            Nenhum servico cadastrado. Adicione o primeiro abaixo.
          </p>
        ) : (
          servicosTipo.map((st) => (
            <ServicoTipoItem
              key={st.id}
              servicoTipo={st}
              onToggle={() => onToggle(st)}
              onDelete={() => onDelete(st.id)}
              onUpdatePreco={(preco) => onUpdatePreco(st, preco)}
              onUpdateNome={(nome) => onUpdateNome(st, nome)}
            />
          ))
        )}
      </div>

      <div style={{ borderTop: '1px solid ' + colors.border, paddingTop: '0.75rem' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.4rem' }}>
          Adicionar novo servico
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <Input
              placeholder="Nome do servico (ex: Lavagem Premium)"
              value={novoServico.nome}
              onChange={(e) => onNovoServicoChange((s) => ({ ...s, nome: e.target.value }))}
              style={{ fontSize: '0.85rem' }}
            />
          </div>
          <div style={{ width: '100px' }}>
            <Input
              type="number"
              placeholder="Preco"
              value={novoServico.preco}
              onChange={(e) => onNovoServicoChange((s) => ({ ...s, preco: e.target.value }))}
              style={{ fontSize: '0.85rem' }}
            />
          </div>
          <button onClick={onAddServico} style={btnStyle(colors.primary, colors.primaryDark, { padding: '0.5rem 0.75rem', fontSize: '0.82rem', flexShrink: 0 })}>
            <Plus size={14} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}

function ServicoTipoItem({ servicoTipo: st, onToggle, onDelete, onUpdatePreco, onUpdateNome }) {
  return (
    <div
      style={{
        padding: '0.75rem',
        backgroundColor: st.ativo ? '#f8fafc' : '#f1f5f9',
        borderRadius: '0.6rem',
        border: '2px solid ' + (st.ativo ? colors.border : '#e2e8f0'),
        opacity: st.ativo ? 1 : 0.55,
        transition: 'all 0.15s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <button
          onClick={onToggle}
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: st.ativo ? colors.success : '#cbd5e1',
            color: '#fff',
            flexShrink: 0,
          }}
          title={st.ativo ? 'Desativar' : 'Ativar'}
        >
          {st.ativo ? <Check size={12} /> : <X size={12} />}
        </button>
        <Input
          defaultValue={st.nome}
          onBlur={(e) => { if (e.target.value !== st.nome) onUpdateNome(e.target.value); }}
          style={{ flex: 1, padding: '0.3rem 0.5rem', fontSize: '0.85rem', fontWeight: 600 }}
        />
        <button
          onClick={onDelete}
          style={{ padding: '0.25rem', color: colors.danger, background: 'none', border: 'none', cursor: 'pointer', borderRadius: '0.25rem', flexShrink: 0 }}
        >
          <Trash2 size={14} />
        </button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', paddingLeft: '2rem' }}>
        <span style={{ fontSize: '0.75rem', color: colors.muted, fontWeight: 500 }}>Preco:</span>
        <span style={{ fontSize: '0.75rem', color: colors.muted }}>R$</span>
        <Input
          type="number"
          defaultValue={parseFloat(st.preco)}
          onBlur={(e) => onUpdatePreco(e.target.value)}
          style={{ width: '80px', padding: '0.3rem 0.5rem', fontSize: '0.85rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}
        />
      </div>
    </div>
  );
}

function SecaoPix({ formConfig, onFormConfigChange }) {
  return (
    <div style={cardStyle()}>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: colors.dark, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <QrCode size={16} style={{ color: colors.primary }} /> Pix
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.25rem' }}>
            Chave Pix
          </label>
          <Input
            type="text"
            value={formConfig.chave_pix || ''}
            onChange={(e) => onFormConfigChange((f) => ({ ...f, chave_pix: e.target.value }))}
            placeholder="Cole sua chave Pix aqui"
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.25rem' }}>
            QR Code Pix
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {formConfig.qrcode_pix_url && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem',
                  backgroundColor: '#f8fafc',
                  borderRadius: '0.5rem',
                  border: '1px solid ' + colors.border,
                }}
              >
                <img
                  src={formConfig.qrcode_pix_url}
                  alt="QR Code atual"
                  style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: '0.25rem' }}
                />
                <span
                  style={{
                    flex: 1,
                    fontSize: '0.75rem',
                    color: colors.muted,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formConfig.qrcode_pix_url.startsWith('data:') ? 'Imagem anexada' : formConfig.qrcode_pix_url}
                </span>
                <button
                  onClick={() => onFormConfigChange((f) => ({ ...f, qrcode_pix_url: '' }))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.danger, padding: '0.2rem' }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 0.75rem',
                  backgroundColor: '#f0f9ff',
                  borderRadius: '0.5rem',
                  border: '1px dashed ' + colors.blueBorder,
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  color: colors.primary,
                  fontWeight: 600,
                }}
              >
                <Plus size={16} /> Selecionar imagem do celular/computador
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => onFormConfigChange((f) => ({ ...f, qrcode_pix_url: ev.target.result }));
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
              <span style={{ fontSize: '0.7rem', color: colors.muted, textAlign: 'center' }}>ou</span>
              <Input
                type="url"
                value={formConfig.qrcode_pix_url || ''}
                onChange={(e) => onFormConfigChange((f) => ({ ...f, qrcode_pix_url: e.target.value }))}
                placeholder="Cole a URL da imagem"
                style={{ fontSize: '0.82rem' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SecaoEstabelecimento({ formConfig, onFormConfigChange }) {
  return (
    <div style={cardStyle()}>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: colors.dark }}>Estabelecimento</h3>
      <div>
        <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: colors.darkMid, marginBottom: '0.25rem' }}>
          Nome do Estabelecimento
        </label>
        <Input
          type="text"
          value={formConfig.nome_estabelecimento || ''}
          onChange={(e) => onFormConfigChange((f) => ({ ...f, nome_estabelecimento: e.target.value }))}
          placeholder="Lava Jato"
        />
      </div>
    </div>
  );
}
