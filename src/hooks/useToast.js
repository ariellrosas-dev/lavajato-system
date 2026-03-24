import { useState, useCallback } from 'react';

export function useToast() {
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = useCallback((mensagem, tipo = 'success') => {
    setToastMsg({ mensagem, tipo });
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  return { toastMsg, showToast };
}
