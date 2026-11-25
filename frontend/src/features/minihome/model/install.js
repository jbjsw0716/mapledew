let installPrompt = null;
const appScope = '/minihome/';
const workerFile = '/minihome-sw.js';
const installKey = 'mapledew.install-observed';
let observedInstall = readObservedInstall();
const listeners = new Set();

export function isMiniHomePath(path = window.location.pathname) {
  return path.startsWith(appScope);
}

// 현재 브라우저 프로필에서 확인한 설치 여부를 읽는다.
function readObservedInstall() {
  try { return localStorage.getItem(installKey) === 'yes'; }
  catch { return false; }
}

// 설치가 다시 가능해졌을 때 이전 설치 기록도 갱신한다.
function rememberInstall(installed) {
  observedInstall = installed;
  try {
    if (installed) localStorage.setItem(installKey, 'yes');
    else localStorage.removeItem(installKey);
  } catch {
    // 저장소가 차단된 창은 메모리 상태만 갱신한다.
  }
}

// 앱 시작 전에 브라우저의 설치 신호를 수집한다.
window.addEventListener('beforeinstallprompt', (event) => {
  if (!isMiniHomePath()) return;
  event.preventDefault();
  installPrompt = event;
  rememberInstall(false);
  listeners.forEach((listener) => listener());
});
window.addEventListener('appinstalled', () => {
  if (!isMiniHomePath()) return;
  rememberInstall(true);
  installPrompt = null;
  listeners.forEach((listener) => listener());
});

// 창의 실행 모드와 현재 설치 버튼 사용 가능 여부를 읽는다.
export function getInstallState() {
  return {
    standalone: isMiniHomePath() && (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true),
    canPrompt: Boolean(installPrompt),
    installed: observedInstall,
  };
}

// 설치 상태가 바뀌면 안내 화면을 갱신한다.
export function subscribeInstall(listener) {
  listeners.add(listener);
  const display = window.matchMedia('(display-mode: standalone)');
  display.addEventListener('change', listener);
  return () => {
    listeners.delete(listener);
    display.removeEventListener('change', listener);
  };
}

// 사용자 동작을 브라우저의 실제 설치 창에 연결한다.
export async function promptInstall() {
  const pending = installPrompt;
  if (!pending) return 'unavailable';
  installPrompt = null;
  listeners.forEach((listener) => listener());
  try {
    await pending.prompt();
    const { outcome } = await pending.userChoice;
    if (outcome === 'accepted') rememberInstall(true);
    listeners.forEach((listener) => listener());
    return outcome;
  } catch {
    return 'unavailable';
  }
}

// 로컬 개발 서버도 설치 신호를 받을 수 있게 워커를 등록한다.
export async function registerMiniHomeWorker() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) return;
  const serviceWorker = navigator.serviceWorker;
  try {
    const legacy = (await serviceWorker.getRegistrations()).find(({ scope }) => scope === new URL('/', location.origin).href);
    const workers = legacy && [legacy.installing, legacy.waiting, legacy.active].filter(Boolean);
    if (workers?.length && workers.every(({ scriptURL }) => new URL(scriptURL).pathname === workerFile)) await legacy.unregister();
    if (isMiniHomePath()) {
      const path = import.meta.env.DEV ? `${workerFile}?dev=1` : workerFile;
      await serviceWorker.register(path, { scope: appScope });
    }
  } catch (error) {
    console.warn('미니홈피 서비스 워커를 설정하지 못했어요.', error);
  }
}
