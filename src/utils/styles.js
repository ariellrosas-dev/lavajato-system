export const colors = {
  primary: '#0ea5e9',
  primaryDark: '#0284c7',
  success: '#22c55e',
  successDark: '#16a34a',
  danger: '#ef4444',
  dangerDark: '#dc2626',
  warning: '#f59e0b',
  dark: '#1e293b',
  darkMid: '#334155',
  darkLight: '#475569',
  muted: '#64748b',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  bg: '#f0f4f8',
  surface: '#ffffff',
  blueLighter: '#f0f9ff',
  blueBorder: '#bae6fd',
  greenLighter: '#f0fdf4',
  yellowLighter: '#fffbeb',
};

export const cardStyle = (extra = {}) => ({
  backgroundColor: colors.surface,
  borderRadius: '0.75rem',
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)',
  padding: '1.25rem',
  ...extra,
});

export const btnStyle = (bg, hover, extra = {}) => ({
  backgroundColor: bg,
  color: '#fff',
  fontWeight: 600,
  padding: '0.5rem 1rem',
  borderRadius: '0.5rem',
  border: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  transition: 'background-color 0.2s',
  fontSize: '0.9rem',
  ...extra,
});

export const inputStyle = {
  width: '100%',
  padding: '0.6rem 1rem',
  border: '1px solid ' + colors.border,
  borderRadius: '0.5rem',
  outline: 'none',
  fontSize: '0.95rem',
  fontFamily: 'inherit',
  transition: 'border-color 0.2s, box-shadow 0.2s',
};

export const toggleCardStyle = (active, color = colors.primary, lightBg = colors.blueLighter) => ({
  padding: '0.9rem',
  borderRadius: '0.75rem',
  border: '2px solid ' + (active ? color : colors.border),
  backgroundColor: active ? lightBg : colors.surface,
  cursor: 'pointer',
  fontFamily: 'inherit',
  transition: 'all 0.18s',
});

export const badgeStyle = (type) => {
  const map = {
    success: { bg: '#dcfce7', color: '#166534' },
    warning: { bg: '#fef9c3', color: '#854d0e' },
    danger: { bg: '#fee2e2', color: '#991b1b' },
  };
  const t = map[type] || map.success;
  return {
    backgroundColor: t.bg,
    color: t.color,
    padding: '0.2rem 0.65rem',
    borderRadius: '9999px',
    fontSize: '0.8rem',
    fontWeight: 600,
    display: 'inline-block',
  };
};
