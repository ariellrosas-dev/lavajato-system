import { useState } from 'react';
import { colors, inputStyle } from '../utils/styles';

export function Input({ style = {}, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      style={{
        ...inputStyle,
        ...style,
        borderColor: focused ? colors.primary : colors.border,
        boxShadow: focused ? '0 0 0 2px rgba(14,165,233,0.2)' : 'none',
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}
