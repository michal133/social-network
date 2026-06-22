export function getId(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return String(value._id ?? value);
}

export function isSameUser(a, b) {
  return getId(a) === getId(b);
}
