export const Spinner = ({ size = 20 }) => (
  <div
    style={{
      width: size,
      height: size,
      border: '3px solid rgba(255,255,255,0.4)',
      borderTopColor: 'white',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      flexShrink: 0,
    }}
  />
);
