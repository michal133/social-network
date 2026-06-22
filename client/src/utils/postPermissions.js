import { getId, isSameUser } from './id';

export function canDeletePost(post, user) {
  if (!post || !user) return false;
  if (isSameUser(post.author, user)) return true;
  if (!post.group) return false;
  const adminId = getId(post.group.admin);
  return adminId && adminId === getId(user);
}

export function canEditPost(post, user) {
  return isSameUser(post.author, user);
}
