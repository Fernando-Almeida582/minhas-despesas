import { useEffect, useRef } from 'react';
import { formatCurrencyInput } from './expenseUtils.js';

export function CurrencyInput({ id, defaultValue }) {
  const inputRef = useRef(null);

  useEffect(() => {
    const input = inputRef.current;
    let previous = { value: input.value, caret: input.value.length };

    function remember() {
      previous = { value: input.value, caret: input.selectionStart ?? input.value.length };
    }

    function format(event) {
      if (event.isComposing) return;
      const result = formatCurrencyInput(input.value, input.selectionStart ?? input.value.length, previous);
      input.value = result.value;
      input.setSelectionRange(result.caret, result.caret);
      previous = result;
    }

    input.addEventListener('beforeinput', remember);
    input.addEventListener('input', format);
    input.addEventListener('compositionend', format);
    return () => {
      input.removeEventListener('beforeinput', remember);
      input.removeEventListener('input', format);
      input.removeEventListener('compositionend', format);
    };
  }, []);

  return <input ref={inputRef} id={id} name="amount" defaultValue={defaultValue}
    placeholder="0,00" inputMode="numeric" required autoComplete="off" />;
}
