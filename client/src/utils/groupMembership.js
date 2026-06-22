import { getId } from './id';

export function getMembership(group, userId) {
  if (!group || !userId) return 'none';
  const uid = getId(userId);
  if (getId(group.admin) === uid) return 'admin';
  const member = group.members?.find((m) => getId(m.user) === uid);
  if (!member) return 'none';
  return member.status;
}

export function membershipLabel(status) {
  switch (status) {
    case 'admin':
      return 'מנהל/ת';
    case 'approved':
      return 'חבר/ה';
    case 'pending':
      return 'ממתין לאישור';
    case 'rejected':
      return 'נדחה';
    default:
      return 'לא חבר/ה';
  }
}

export function canViewGroupPosts(status) {
  return status === 'admin' || status === 'approved';
}
