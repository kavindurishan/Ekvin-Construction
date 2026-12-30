/**
 * Sri Lankan Phone Number Formatter & Validator
 * Accepts:
 *  - Local 10-digit format: 07X XXX XXXX or 0XX XXX XXXX (e.g. 077 890 4422, 011 245 8890)
 *  - International +94 format: +94 7X XXX XXXX or 94 7X XXX XXXX (11 digits: 94 + 9 digits)
 */

export function formatSLPhone(raw, { digitsOnly = false } = {}) {
  const str = String(raw || '');
  const trimmed = str.trim();
  const hasPlus = trimmed.startsWith('+');
  let digits = trimmed.replace(/\D/g, '');

  if (!digits) return hasPlus ? '+' : '';

  if (digitsOnly) {
    if (digits.startsWith('94')) return digits.slice(0, 11);
    if (digits.startsWith('0')) return digits.slice(0, 10);
    return digits.slice(0, 11);
  }

  // International +94 or 94 format (11 digits: 94 + 9 digits)
  if (hasPlus || digits.startsWith('94')) {
    digits = digits.slice(0, 11);
    const prefix = hasPlus ? '+' : '';
    if (digits.length <= 2) return `${prefix}${digits}`;
    const cc = digits.slice(0, 2);
    const rest = digits.slice(2);
    if (rest.length <= 2) return `${prefix}${cc} ${rest}`;
    if (rest.length <= 5) return `${prefix}${cc} ${rest.slice(0, 2)} ${rest.slice(2)}`;
    return `${prefix}${cc} ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5, 9)}`;
  }

  // Local 0XX format (10 digits: 0 + 9 digits)
  if (digits.startsWith('0')) {
    digits = digits.slice(0, 10);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
  }

  // Fallback for partial typing without leading 0 or +94 (cap at 10 digits)
  digits = digits.slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
}

export function isValidSLPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  // Local SL number: 0 + [1-9] + 8 digits (10 digits total)
  if (/^0[1-9]\d{8}$/.test(digits)) return true;
  // International SL number: 94 + [1-9] + 8 digits (11 digits total)
  if (/^94[1-9]\d{8}$/.test(digits)) return true;
  return false;
}

export function normalizeSLToWhatsApp(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (/^0[1-9]\d{8}$/.test(digits)) return `94${digits.slice(1)}`;
  if (/^94[1-9]\d{8}$/.test(digits)) return digits;
  return digits;
}
