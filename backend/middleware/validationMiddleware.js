function sanitizeText(value, maxLength = 2000) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[<>]/g, (ch) => (ch === '<' ? '&lt;' : '&gt;'))
    .trim()
    .slice(0, maxLength);
}

function sanitizePlainText(value, maxLength = 2000) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '').trim().slice(0, maxLength);
}

function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidDateISO(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00`);
  return !Number.isNaN(d.getTime());
}

function isValidImageSource(urlOrData) {
  if (!urlOrData || typeof urlOrData !== 'string') return false;
  const trimmed = urlOrData.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed.length <= 1024;
  }
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    // Limitar tamaño en base64 a ~3.5MB
    return trimmed.length <= 4800000;
  }
  return false;
}

function isValidBoliviaPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 14;
}

module.exports = {
  sanitizeText,
  sanitizePlainText,
  isValidEmail,
  isValidDateISO,
  isValidImageSource,
  isValidBoliviaPhone
};
