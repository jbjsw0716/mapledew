import { demoStorageKey, hasDemoSession } from '../../account/model/demoAccount';
import { defaultSkinId, homeSkins } from '../../minihome/model/homeDemoContent';
import { currencyNames, getDecorCatalog, decorPrice } from './decorCatalog';
import { demoTracks } from '../../jukebox/model/demoTracks';

const key = 'mapledew.demo-music-shop';
const hour = 60 * 60 * 1000;
const day = 24 * hour;
const initialWallet = {
  balance: 300, dewBalance: 300, purchasedIds: [], selectedId: '',
  rentals: {}, ownedItems: {}, selectedSkinId: '', activity: [], credited: {}, exchangeWeek: null,
  orders: [], exchanges: [], earningEvents: [],
};

export const exchangeRate = { dew: 100, maple: 10 };
export const weeklyExchangeLimit = 5;

export const demoActivities = [
  { id: 'attendance', label: '출석 체크', amount: 5, daily: true },
  { id: 'mutual-visit', label: '일촌 상호 방문 예시', amount: 3, daily: true },
  { id: 'guest-adoption', label: '방명록 채택 예시', amount: 5, daily: false },
  { id: 'comment-adoption', label: '댓글 채택 예시', amount: 5, daily: false },
];

function legacyOrders(wallet) {
  const decor = Object.entries(wallet.ownedItems ?? {}).map(([id, date]) => {
    const item = getDecorCatalog().find((product) => product.id === id);
    if (!item) return null;
    const payment = wallet.activity?.find((entry) => entry.label === `${item.name} 영구 구매`);
    const source = payment?.dew < 0 ? 'dew' : payment?.maple < 0 ? 'maple' : null;
    return { id: `previous:${id}`, name: item.name, source, date, price: source ? -payment[source] : null };
  }).filter(Boolean);
  return [...decor.sort((a, b) => b.date - a.date), ...(wallet.purchasedIds ?? []).map((id) => {
    const item = demoTracks.find((track) => track.id === id);
    return item && { id: `previous:jukebox:${id}`, name: item.title, source: 'jukebox', date: null, price: null };
  }).filter(Boolean)];
}

function legacyEarnings(wallet) {
  return demoActivities.flatMap(({ id, label }) => {
    const earned = wallet.activity?.filter((item) => item.label === label) ?? [];
    if (earned.length) return earned.map(({ date }) => ({ id, date }));
    const previous = wallet.credited?.[id];
    return previous ? [{ id, date: typeof previous === 'string' ? Date.parse(previous + 'T00:00:00+09:00') : 0 }] : [];
  });
}

export function readDemoWallet() {
  if (!hasDemoSession()) return initialWallet;
  try {
    const stored = JSON.parse(sessionStorage.getItem(demoStorageKey(key)));
    if (stored && typeof stored === 'object') {
      // 이전 체험의 구매 내역을 보존하며 초기 단풍 차이만 더한다.
      const balance = typeof stored.dewBalance === 'number' ? stored.balance : stored.balance + 180;
      const { skins, ...current } = stored;
      return {
        ...initialWallet, ...current, rentals: current.rentals ?? skins ?? {},
        orders: current.orders ?? legacyOrders(current), earningEvents: current.earningEvents ?? legacyEarnings(current),
        exchanges: current.exchanges ?? (current.activity ?? []).filter((entry) => entry.label === '이슬을 단풍으로 교환')
          .map(({ date, dew, maple }) => ({ date, dew: -dew, maple })),
        balance: Number.isFinite(balance) ? balance : initialWallet.balance,
      };
    }
  } catch {
    // 탭 저장소를 사용할 수 없으면 기본 체험 잔액으로 조회한다.
  }
  return initialWallet;
}

export function saveDemoWallet(wallet) {
  if (!hasDemoSession()) throw new Error('로그인 후 이용해 주세요.');
  sessionStorage.setItem(demoStorageKey(key), JSON.stringify(wallet));
  return wallet;
}

function updateMemberWallet(update) {
  if (!hasDemoSession()) throw new Error('로그인 후 이용해 주세요.');
  return saveDemoWallet(update(readDemoWallet(), Date.now()));
}

function record(wallet, date, entry) {
  return [{ ...entry, date }, ...wallet.activity].slice(0, 12);
}

function koreaDate(now) {
  return new Date(now + 9 * hour).toISOString().slice(0, 10);
}

export function nextWalletUpdate(wallet, now) {
  const nextDay = (Math.floor((now + 9 * hour) / day) + 1) * day - 9 * hour;
  return Math.min(nextDay, ...Object.values(wallet.rentals).filter((end) => end > now));
}

export function activityClaimed(wallet, activity, now = Date.now()) {
  const mark = activity.daily ? koreaDate(now) : true;
  return wallet.credited[activity.id] === mark;
}

export function earningCounts(wallet, id, now) {
  const events = wallet.earningEvents.filter((entry) => entry.id === id);
  return { today: events.filter((entry) => koreaDate(entry.date) === koreaDate(now)).length, total: events.length };
}

export function claimDemoActivity(id) {
  const activity = demoActivities.find((item) => item.id === id);
  if (!activity) throw new Error('적립 활동을 확인해 주세요.');
  return updateMemberWallet((wallet, now) => {
    if (activityClaimed(wallet, activity, now)) throw new Error('이미 받은 적립 보상이에요.');
    const mark = activity.daily ? koreaDate(now) : true;
    return {
      ...wallet,
      dewBalance: wallet.dewBalance + activity.amount,
      credited: { ...wallet.credited, [id]: mark },
      earningEvents: [{ id, date: now }, ...wallet.earningEvents],
      activity: record(wallet, now, { label: activity.label, dew: activity.amount }),
    };
  });
}

function koreaWeek(now) {
  const weekday = new Date(now + 9 * hour).getUTCDay();
  return koreaDate(now - ((weekday + 6) % 7) * day);
}

export function weeklyExchangesUsed(wallet, now = Date.now()) {
  return wallet.exchangeWeek?.start === koreaWeek(now) ? wallet.exchangeWeek.used : 0;
}

export function exchangeDemoCurrency(quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('교환할 횟수를 한 번 이상 선택해 주세요.');
  const cost = quantity * exchangeRate.dew;
  const amount = quantity * exchangeRate.maple;
  return updateMemberWallet((wallet, now) => {
    const used = weeklyExchangesUsed(wallet, now);
    if (used >= weeklyExchangeLimit) throw new Error('이번 주 교환 횟수를 모두 사용했어요.');
    if (wallet.dewBalance < cost) throw new Error('교환에 필요한 이슬이 부족해요.');
    return {
      ...wallet,
      dewBalance: wallet.dewBalance - cost,
      balance: wallet.balance + amount,
      exchangeWeek: { start: koreaWeek(now), used: used + 1 },
      exchanges: [{ date: now, dew: cost, maple: amount }, ...wallet.exchanges],
      activity: record(wallet, now, { label: '이슬을 단풍으로 교환', dew: -cost, maple: amount }),
    };
  });
}

export function activeRental(wallet, itemId, now = Date.now()) {
  const endsAt = wallet.rentals[itemId];
  return endsAt > now ? endsAt : null;
}

export function ownsDecor(wallet, itemId) {
  return Object.hasOwn(wallet.ownedItems, itemId);
}

export function canUseSkin(wallet, skin, now = Date.now()) {
  return !skin.premium || ownsDecor(wallet, skin.id) || Boolean(activeRental(wallet, skin.id, now));
}

export function getDemoActiveSkin(wallet, freeSkinId, now = Date.now()) {
  const id = wallet.selectedSkinId || freeSkinId;
  const skin = homeSkins.find((item) => item.id === id);
  if (!skin || !canUseSkin(wallet, skin, now)) return defaultSkinId;
  return skin.id;
}

export function selectDemoSkin(skinId) {
  return updateMemberWallet((wallet, now) => {
    const skin = homeSkins.find((item) => item.id === skinId);
    if (!skin || !canUseSkin(wallet, skin, now)) throw new Error('보관함에 있는 스킨을 선택해 주세요.');
    return { ...wallet, selectedSkinId: skinId };
  });
}

export function checkoutDecor(itemId, currency, days = null, expectedPrice) {
  return updateMemberWallet((wallet, now) => applyDecorPurchase(wallet, now, itemId, currency, days, expectedPrice));
}

function orderEntry(wallet, now, name, source, price, days = null) {
  return [{ id: crypto.randomUUID(), name, source, price, date: now, days }, ...wallet.orders];
}

function applyDecorPurchase(wallet, now, itemId, currency, days, expectedPrice) {
  if (!Object.hasOwn(currencyNames, currency)) throw new Error('결제 재화를 확인해 주세요.');
  const item = getDecorCatalog().find((product) => product.id === itemId && product.state === 'active');
  const price = item && decorPrice(item, currency, days);
  if (!price) throw new Error('상품과 결제 방법을 다시 확인해 주세요.');
  if (expectedPrice != null && expectedPrice !== price) throw new Error('상품 가격이 변경됐어요. 가격을 확인한 뒤 다시 시도해 주세요.');
  const balanceField = currency === 'dew' ? 'dewBalance' : 'balance';
  if (ownsDecor(wallet, item.id)) throw new Error('이미 영구 소장 중인 상품이에요.');
  if (wallet[balanceField] < price) throw new Error(`${currencyNames[currency]} 잔액이 부족해요.`);
  const previousEnd = activeRental(wallet, item.id, now);
  const rentals = { ...wallet.rentals };
  if (days) rentals[item.id] = (previousEnd ?? now) + days * day;
  else delete rentals[item.id];
  const action = days ? (previousEnd ? '연장' : '대여') : '영구 구매';
  return {
    ...wallet,
    [balanceField]: wallet[balanceField] - price,
    rentals,
    ownedItems: days ? wallet.ownedItems : { ...wallet.ownedItems, [item.id]: now },
    orders: orderEntry(wallet, now, item.name, currency, price, days),
    activity: record(wallet, now, { label: `${item.name} ${action}`, [currency]: -price }),
  };
}

function applyMusicPurchase(wallet, now, id) {
  const track = demoTracks.find((item) => item.id === id);
  if (!track) throw new Error('구매할 음악을 찾을 수 없어요.');
  if (wallet.purchasedIds.includes(id)) throw new Error('이미 보관함에 있는 곡이에요.');
  if (wallet.balance < track.price) throw new Error('체험 단풍 잔액이 부족해요.');
  return {
    ...wallet, balance: wallet.balance - track.price, purchasedIds: [...wallet.purchasedIds, id],
    orders: orderEntry(wallet, now, track.title, 'jukebox', track.price),
    activity: record(wallet, now, { label: `${track.title} 음악 구매`, maple: -track.price }),
  };
}

export function checkoutItems(items) {
  if (!items.length) throw new Error('구매할 상품을 선택해 주세요.');
  return updateMemberWallet((wallet, now) => items.reduce((next, { source, id, days, price }) => source === 'jukebox'
    ? applyMusicPurchase(next, now, id) : applyDecorPurchase(next, now, id, source, days, price), wallet));
}
