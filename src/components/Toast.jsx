import { Check, XCircle } from 'lucide-react';
import { colors } from '../utils/styles';

export function Toast({ toast }) {
  if (!toast) return null;

  const bg = toast.tipo === 'error' ? colors.danger : toast.tipo === 'warning' ? colors.warning : colors.success;

  return (
    <div
      className="animate-slide-right no-print"
      style={{
        position: 'fixed',
        bottom: '1.25rem',
        right: '1.25rem',
        padding: '0.85rem 1.25rem',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        backgroundColor: bg,
        color: 'white',
        maxWidth: '90vw',
      }}
    >
      {toast.tipo === 'error' ? <XCircle size={20} /> : <Check size={20} />}
      <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{toast.mensagem}</span>
    </div>
  );
}
