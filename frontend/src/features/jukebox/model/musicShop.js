import { demoTracks } from './demoTracks';
import { checkoutItems, readDemoWallet, saveDemoWallet } from '../../shop/model/demoWallet';

// 현재 탭의 구매 체험 상태를 읽는다.
export function readMusicWallet() {
  return readDemoWallet();
}

// 단풍 잔액과 보관함을 한 번에 저장한다.
export function buyDemoTrack(track) {
  return checkoutItems([{ source: 'jukebox', id: track.id }]);
}

// 보관함에 있는 곡을 내 홈피 배경음악으로 지정하거나 해제한다.
export function selectDemoBackground(trackId) {
  const wallet = readMusicWallet();
  if (trackId && !wallet.purchasedIds.includes(trackId)) throw new Error('구매한 곡만 설정할 수 있어요.');
  const next = { ...wallet, selectedId: trackId };
  return saveDemoWallet(next);
}

// 내 체험 홈피에 설정된 곡을 찾는다.
export function getDemoBackground() {
  const { selectedId } = readMusicWallet();
  return demoTracks.find((track) => track.id === selectedId);
}
