import { useEffect, useState } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import { listItem, listsChanged, readShopLists, recentItemLifetime, rememberShopItem, shopListTabs, toggleShopItem } from '../model/shopLists';

export function useShopLists(isMember) {
  const [lists, setLists] = useState(readShopLists);
  useEffect(() => {
    function refresh() { setLists(readShopLists()); }
    refresh();
    window.addEventListener(listsChanged, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener(listsChanged, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [isMember]);
  useEffect(() => {
    const last = lists.recent.at(-1);
    if (!last) return;
    const timer = setTimeout(() => setLists(readShopLists()), Math.max(1, last.date + recentItemLifetime - Date.now()));
    return () => clearTimeout(timer);
  }, [lists.recent]);
  return lists;
}

export function StoreActions({ source, id, isMember, onAuth }) {
  const lists = useShopLists(isMember);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!isMember) return;
    try { rememberShopItem(listItem(source, id)); } catch { setError('최근 본 상품을 저장할 수 없어요.'); }
  }, [isMember, source, id]);
  return <>
    <ShopItemActions source={source} id={id} isMember={isMember} onAuth={onAuth} lists={lists} />
    {error && <p role="alert">{error}</p>}
  </>;
}

export function ShopItemActions({ source, id, isMember, onAuth, lists, label }) {
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const item = listItem(source, id);
  return (
    <div className={label ? 'store-actions store-actions-compact' : 'store-actions'}>
      {shopListTabs.slice(0, 2).map(({ id: tab, name, icon }) => {
        const saved = isMember && lists[tab].some(({ key }) => key === item.key);
        return <button key={tab} type="button" className="button button-outline store-action" aria-pressed={saved}
          aria-label={label ? `${label} ${name}` : name} title={`${name} ${saved ? '해제' : '등록'}`}
          onClick={() => {
            if (!isMember) { onAuth(); return; }
            try {
              const updated = toggleShopItem(tab, item);
              const registered = updated[tab].some(({ key }) => key === item.key);
              setStatus(`${name}${registered ? '에 등록했어요.' : '에서 해제했어요.'}`);
              setError('');
            } catch (failure) {
              setStatus('');
              setError(failure.message);
            }
          }}>
          <Icon name={icon} size={16} filled={saved} />{!label && (saved ? `${name} 등록됨` : name)}
        </button>
      })}
      <span className="visually-hidden" role="status">{status}</span>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
