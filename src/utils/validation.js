export function clamp(val, min, max) {
  const num = Number(val);
  if (Number.isNaN(num)) return min;
  return Math.min(Math.max(num, min), max);
}

export function validateNumber(val, min, max, label = 'Value') {
  if (val === '' || val === null || val === undefined) {
    return `${label} is required.`;
  }
  const num = Number(val);
  if (Number.isNaN(num)) {
    return `${label} must be a valid number.`;
  }
  if (num < min || num > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return null;
}

export function validateRequiredText(val, label = 'Name') {
  if (!val || typeof val !== 'string' || val.trim().length < 2) {
    return `${label} must be at least 2 characters.`;
  }
  return null;
}
