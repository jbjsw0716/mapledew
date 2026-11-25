import { useEffect, useState } from 'react';
import { BoardDate } from '../../../shared/ui/BoardDialog';
import { Dialog } from '../../../shared/ui/Dialog';
import { Icon } from '../../../shared/ui/Icon';
import { Pagination } from '../../../shared/ui/Pagination';
import { PageFilters, useFilterDraft } from '../../../shared/ui/PageFilters';
import { checkoutItems, ownsDecor, readDemoWallet } from '../model/demoWallet';
import { currencyNames } from '../model/decorCatalog';
import { rememberShopItem, removeShopItems, saveShopItemOption, shopItemDetails, shopListTabs, shopSources } from '../model/shopLists';
import { useShopLists } from './StoreActions';
import './shopping-lists.css';

const size = 8;
const format = new Intl.NumberFormat('ko-KR');
const ownership = (days) => days ? `${days}일 대여` : '영구 소장';
const itemPrice = (item) => `${currencyNames[item.currency]} ${format.format(item.price)}개`;

export function ShoppingLists({ tab, isMember }) {
  const lists = useShopLists(isMember);
  const [wallet, setWallet] = useState(readDemoWallet);
  const [selected, setSelected] = useState(new Set());
  const filter = useFilterDraft({ source: '' });
  const { source } = filter.applied;
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState(null);
  const [option, setOption] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const items = lists[tab].map((item) => {
    const detail = shopItemDetails(item);
    return detail && { ...item, ...detail, owned: item.source === 'jukebox' ? wallet.purchasedIds.includes(item.id) : ownsDecor(wallet, item.id) };
  }).filter(Boolean);
  const visible = items.filter((item) => !source || item.source === source);
  const saved = items.filter((item) => selected.has(item.key));
  const buyers = saved.filter((item) => !item.owned && item.available !== false);
  const visibleSelected = visible.filter((item) => selected.has(item.key)).length;
  const all = visible.length > 0 && visible.length === visibleSelected;
  const pages = Math.ceil(visible.length / size);
  const current = Math.max(0, Math.min(page, pages - 1));
  const name = shopListTabs.find(({ id }) => id === tab).name;

  useEffect(() => {
    function restore(event) { if (event.persisted) setWallet(readDemoWallet()); }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  function check(key, checked) {
    const next = new Set(selected);
    if (checked) next.add(key); else next.delete(key);
    setSelected(next);
  }

  function remove() {
    try {
      removeShopItems(tab, new Set(saved.map(({ key }) => key)));
      setSelected(new Set());
      setMessage('선택한 항목을 목록에서 지웠어요.');
    } catch (failure) { setMessage(failure.message); }
  }

  function purchase(items) {
    if (new Set(items.map(({ source, id }) => source === 'jukebox' ? `music:${id}` : id)).size !== items.length) {
      setMessage('같은 상품을 여러 상점에서 골랐어요. 상품별로 한 판매처만 선택해 주세요.');
      return;
    }
    setMessage('');
    setError('');
    setPending(items);
  }

  function confirm() {
    try {
      setWallet(checkoutItems(pending));
    } catch (failure) { setError(failure.message); return; }
    const keys = new Set(pending.map(({ key }) => key));
    try { removeShopItems('cart', keys); } catch { /* 구매는 지갑에 먼저 저장됐다. */ }
    setPending(null);
    setSelected(new Set());
    setMessage('구매한 상품을 구매 내역에 기록했어요.');
  }
  function saveOption() {
    try {
      saveShopItemOption(tab, option.key, option.days);
      setOption(null);
    } catch (failure) {
      setError(failure.message);
    }
  }

  function showOption(item) {
    setError('');
    setOption(item);
    try {
      rememberShopItem({ key: item.key, source: item.source, id: item.id });
    } catch {
      setError('최근 본 상품을 저장하지 못했어요.');
    }
  }

  return (
    <section className="account-card shopping-list" aria-label={`${name} 목록`}>
      <h2>{name}</h2>
      {tab === 'recent' && <p className="board-note">최근 3일간 열어 본 상품과 음악을 보여줘요.</p>}
      <PageFilters label="판매처 필터" onApply={() => { filter.apply(); setPage(0); }} onReset={() => { filter.reset(); setPage(0); }} controls={<div className="filter-fields">
        <label>판매처<select value={filter.draft.source} onChange={(event) => filter.edit({ source: event.target.value })}>
          <option value="">전체 판매처</option>
          {Object.entries(shopSources).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
      </div>}>
      <div className="commerce-toolbar">
        <label><input type="checkbox" ref={(node) => {
          if (node) node.indeterminate = visibleSelected > 0 && !all;
        }} checked={all} disabled={!visible.length} onChange={(event) => {
          const next = new Set(selected);
          for (const { key } of visible) if (event.target.checked) next.add(key); else next.delete(key);
          setSelected(next);
        }} /> 표시된 목록 선택</label>
        <span role="status">{saved.length}개 선택{saved.length > visibleSelected && ' · 다른 판매처 포함'}</span>
        <button type="button" className="button button-outline" disabled={!saved.length} onClick={remove}>선택 삭제</button>
        {tab !== 'recent' && <button type="button" className="button button-dark" disabled={!buyers.length} onClick={() => purchase(buyers)}>선택 구매</button>}
      </div>
      {message && <p className="board-note" role="status">{message} {message.startsWith('구매한') && <a href="/account?tab=orders">구매 내역 보기</a>}</p>}
      {!visible.length ? <p className="empty-state">표시할 항목이 없어요.</p> : (
        <ul className="commerce-rows">
          {visible.slice(current * size, (current + 1) * size).map((item) => (
            <li key={item.key}>
              <input type="checkbox" aria-label={`${item.title} ${shopSources[item.source]} 선택`} checked={selected.has(item.key)} onChange={(event) => check(item.key, event.target.checked)} />
              {tab === 'recent' && item.available !== false ? <a href={item.href}><img src={item.image} width="52" height="52" alt="" />
                <span><strong>{item.title}</strong><small>{shopSources[item.source]} · {itemPrice(item)}</small></span></a> :
                <button className="shopping-item-detail" type="button" onClick={() => showOption(item)}>
                  <img src={item.image} width="52" height="52" alt="" />
                  <span><strong>{item.title}</strong><small>{shopSources[item.source]} · {item.available === false ? '판매 종료' : `${ownership(item.days)} · ${itemPrice(item)}`}</small></span>
                </button>}
              {item.owned ? <small>구매 완료</small> : tab !== 'recent' && item.available !== false && <button className="button button-outline" type="button" onClick={() => purchase([item])}>바로 구매<span className="visually-hidden"> {item.title}</span></button>}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={current} count={pages} onChange={setPage} label={`${name} 페이지`} />
      </PageFilters>
      {option && <Dialog title={option.title} icon="cart" className="shopping-option-dialog" onClose={() => setOption(null)}>
        <div className="shopping-option-content">
        <div className="shopping-option-info"><img src={option.image} width="90" height="90" alt="" />
          <p>{shopSources[option.source]} · {option.info}</p></div>
        {option.options?.length > 0 && !option.owned && <label className="currency-dialog-field shopping-option-field">구매 방식
          <select value={option.days ?? ''} onChange={(event) => {
            const days = Number(event.target.value) || null;
            setOption({ ...option, ...shopItemDetails({ ...option, days }) });
          }}>
            <option value="">영구 소장</option>
            {option.options.map((days) => <option key={days} value={days}>{days}일 대여</option>)}
          </select>
        </label>}
        <p className="shopping-option-price">{option.owned ? '이미 소장하고 있어요.' : option.available === false ? '판매가 종료됐어요.' : `${ownership(option.days)} · ${itemPrice(option)}`}</p>
        {error && <p className="shop-error" role="alert">{error}</p>}
        </div>
        {!option.owned && option.available !== false && tab !== 'recent' && <div className="shopping-option-actions">
          {option.options?.length > 0 && <button className="button button-outline" type="button" onClick={saveOption}>옵션 저장</button>}
          <button className="button button-dark" type="button" onClick={() => { setOption(null); purchase([option]); }}>바로 구매</button>
        </div>}
      </Dialog>}
      {pending && <Dialog title="구매 확인" onClose={() => setPending(null)} icon="cart">
        <p>{pending.length}개 상품을 구매합니다.</p>
        {Object.entries(currencyNames).map(([id, label]) => {
          const total = pending.filter(({ currency }) => currency === id).reduce((sum, item) => sum + item.price, 0);
          return total > 0 && <p key={id}>{label} {format.format(total)}개 사용</p>;
        })}
        {error && <p className="shop-error" role="alert">{error}</p>}
        <button type="button" className="button button-dark" onClick={confirm}>구매 확정</button>
      </Dialog>}
    </section>
  );
}

export function PurchaseHistory() {
  const wallet = readDemoWallet();
  const [page, setPage] = useState(0);
  const [source, setSource] = useState('');
  const orders = wallet.orders.filter((order) => !source || order.source === source);
  return <section className="account-card" aria-label="구매 내역">
    <h2>구매 내역</h2>
    <div className="faq-tabs" role="group" aria-label="구매 판매처">
      {Object.entries({ '': '전체', ...shopSources }).map(([id, name]) => <button key={id} className="button button-outline"
        type="button" aria-pressed={source === id} onClick={() => { setSource(id); setPage(0); }}>{name}</button>)}
    </div>
    {!orders.length && <p className="empty-state">기록된 구매·대여 내역이 없어요.</p>}
    <ul className="commerce-rows">
      {orders.slice(page * size, (page + 1) * size).map((order) => <li key={order.id}>
        <span><strong>{order.name}</strong><small>{shopSources[order.source] ?? '꾸미기 상점'} · {order.days ? `${order.days}일 대여` : '영구 구매'}</small></span>
        <span>{order.price == null ? '가격 기록 없음' : `${currencyNames[order.source === 'jukebox' ? 'maple' : order.source]} ${format.format(order.price)}개`}</span>
        {order.date == null ? <small>날짜 기록 없음</small> : <BoardDate value={new Date(order.date).toISOString()} />}
      </li>)}
    </ul>
    <Pagination page={page} count={Math.ceil(orders.length / size)} onChange={setPage} label="구매 내역 페이지" />
  </section>;
}
