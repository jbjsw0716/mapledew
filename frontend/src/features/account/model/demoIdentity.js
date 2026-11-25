export const demoAccount = { username: 'bomi', nickname: '봄이', email: 'bomi@example.test', password: 'MapleDew-demo-2026' };
export const demoAdmin = { username: 'mapleadmin', nickname: '메이플듀 운영자', email: 'mapleadmin@example.test', password: 'MapleDew-admin-demo-2026' };
export const demoSessionKey = 'mapledew.demo-session';
export const legacySessionKey = 'minihome.demo-member';

export function demoIdentity(role) {
  return role === 'admin' ? demoAdmin : role === 'member' ? demoAccount : null;
}

export function readDemoSessionRole() {
  try {
    const session = localStorage.getItem(demoSessionKey);
    if (session === 'admin') return 'admin';
    return session === 'active' || sessionStorage.getItem(legacySessionKey) === 'active' ? 'member' : null;
  } catch {
    return null;
  }
}
