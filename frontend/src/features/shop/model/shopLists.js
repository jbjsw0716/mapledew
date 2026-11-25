import { demoStorageKey, hasDemoSession } from '../../account/model/demoAccount';
import { demoTracks } from '../../jukebox/model/demoTracks';
import { getDecorCatalog, decorPrice, rentalDays } from './decorCatalog';

const storageKey = 'mapledew.member-shop-lists';
export const listsChanged = 'mapledew:shop-lists';
export const shopSources = { dew: '이슬 상점', maple: '단풍 상점', jukebox: '주크박스' };
export const shopListTabs = [
  { id: 'favorites', name: '찜', icon: 'heart' },
  { id: 'cart', name: '장바구니', icon: 'cart' },
  { id: 'recent', name: '최근 본', icon: 'clock' },
];
export const recentItemLifetime = 3 * 24 * 60 * 60 * 1000;

export function listItem(source, id) {
  return { key: `${source}:${id}`, source, id };
}

export function shopItemDetails(item) {
  if (item.source === 'jukebox') {
    const track = demoTracks.find(({ id }) => item.id === id);
    return track && { title: track.title, image: track.cover, price: track.price, currency: 'maple', info: `${track.artist} · ${track.genre}`, href: `/jukebox?item=${track.id}` };
  }
  const decor = getDecorCatalog().find(({ id }) => item.id === id);
  if (!decor) return null;
  const available = decor.state === 'active' && Boolean(decor.prices[item.source]);
  const options = available && item.source === 'dew' && decor.prices.rental ? rentalDays : [];
  const days = options.includes(item.days) ? item.days : null;
  return { title: decor.name, image: decor.art, price: decorPrice(decor, item.source, days), days, options, available,
    info: `${decor.category} · ${decor.type}`, currency: item.source, href: `/shop/${item.source}?item=${item.id}` };
}

export function readShopLists() {
  const empty = { favorites: [], cart: [], recent: [] };
  if (!hasDemoSession()) return empty;
  try {
    const stored = JSON.parse(localStorage.getItem(demoStorageKey(storageKey)));
    const lists = { ...empty, ...stored };
    const now = Date.now();
    return { ...lists, recent: lists.recent.filter((item) => item.date > now - recentItemLifetime && item.date <= now) };
  } catch {
    return empty;
  }
}

function saveShopLists(lists) {
  if (!hasDemoSession()) throw new Error('로그인 후 이용해 주세요.');
  localStorage.setItem(demoStorageKey(storageKey), JSON.stringify(lists));
  window.dispatchEvent(new Event(listsChanged));
  return lists;
}

export function toggleShopItem(list, item) {
  const lists = readShopLists();
  const entries = lists[list];
  return saveShopLists({ ...lists, [list]: entries.some((entry) => entry.key === item.key)
    ? entries.filter((entry) => entry.key !== item.key) : [{ ...item, date: Date.now() }, ...entries] });
}

export function rememberShopItem(item) {
  const lists = readShopLists();
  return saveShopLists({ ...lists, recent: [{ ...item, date: Date.now() }, ...lists.recent.filter((entry) => entry.key !== item.key)] });
}

export function removeShopItems(list, keys) {
  const lists = readShopLists();
  return saveShopLists({ ...lists, [list]: lists[list].filter((entry) => !keys.has(entry.key)) });
}

export function saveShopItemOption(list, key, days) {
  const lists = readShopLists();
  return saveShopLists({ ...lists, [list]: lists[list].map((item) => item.key === key ? { ...item, days } : item) });
}
