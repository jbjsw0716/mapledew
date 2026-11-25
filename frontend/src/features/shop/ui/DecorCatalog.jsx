import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Pagination } from '../../../shared/ui/Pagination';
import { PageFilters, useFilterDraft } from '../../../shared/ui/PageFilters';
import { ShopItemActions, StoreActions, useShopLists } from './StoreActions';
import { Icon } from '../../../shared/ui/Icon';
import { currencyNames, decorCategories, decorPrice, rentalDays } from '../model/decorCatalog';
import { activeRental, ownsDecor } from '../model/demoWallet';
import { OperationsEditButton } from '../../support/ui/OperationsEditor';

const perPage = 12;
const number = new Intl.NumberFormat('ko-KR');
const dateFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' });
const money = (currency, amount) => `${currencyNames[currency]} ${number.format(amount)}개`;
const groups = ['전체', ...decorCategories, '꾸미기 세트'];

function ItemStatus({ owned, endsAt }) {
  if (owned) return <span className="decor-label decor-ownership">영구 소장</span>;
  if (endsAt) return <span className="decor-label decor-ownership">대여 중</span>;
  return null;
}

function ProductCard({ item, wallet, now, currency, onShow, isMember, onAuth, lists, inventory }) {
  const owned = isMember && ownsDecor(wallet, item.id);
  const endsAt = isMember && activeRental(wallet, item.id, now);
  const premium = !item.prices.dew;
  return (
    <li>
      <button className="decor-card" type="button" onClick={() => onShow(item)} aria-label={`${item.name} 상품 보기`}>
        <span className="decor-picture">
          <img src={item.art} alt="" width="300" height="300" loading="lazy" />
          {premium && <span className="decor-label decor-premium">프리미엄</span>}
          <ItemStatus owned={owned} endsAt={endsAt} />
        </span>
        <span className="decor-card-copy">
          <small>{item.category} · {item.type}</small>
          <strong>{item.name}</strong>
          <span className="decor-card-price">{money(currency, decorPrice(item, currency))}<Icon name="right" size={15} /></span>
          {currency === 'dew' && item.prices.rental && <span className="decor-rental-price">대여 {money('dew', item.prices.rental[0])}부터</span>}
          {!owned && endsAt && <time dateTime={new Date(endsAt).toISOString()}>{dateFormat.format(endsAt)}까지</time>}
        </span>
      </button>
      {!inventory && <ShopItemActions source={currency} id={item.id} isMember={isMember} onAuth={onAuth} lists={lists} label={item.name} />}
    </li>
  );
}

function ProductDetails({ item, currency, isAdmin, isMember, wallet, now, appHref, onAuth, onClose, onPurchase, error }) {
  const [rent, setRent] = useState(false);
  const [days, setDays] = useState(rentalDays[0]);
  const [completed, setCompleted] = useState(false);
  const owned = isMember && ownsDecor(wallet, item.id);
  const endsAt = isMember && activeRental(wallet, item.id, now);
  const available = item.state === 'active';
  const allowsRental = currency === 'dew' && Boolean(item.prices.rental);
  const payment = rent ? days : null;
  const price = decorPrice(item, currency, payment);
  const balance = currency === 'dew' ? wallet.dewBalance : wallet.balance;
  const sufficient = balance >= price;
  const action = rent ? (endsAt ? '대여 연장' : '대여 확정') : '영구 구매 확정';

  return (
    <Dialog title={item.name} onClose={onClose} className="decor-dialog">
      <div className="decor-detail">
        <img src={item.art} alt="" width="300" height="300" />
        <div className="decor-detail-copy">
          <p className="decor-detail-category">{item.category} · {item.type}</p>
          {item.contents?.length > 0 && <section aria-label="세트 구성">
            <h3>세트 구성</h3>
            <p>{item.contents.join(' · ')}</p>
          </section>}
          {completed ? <div className="purchase-receipt" role="status">
            <strong>{rent ? '대여 완료' : '구매 완료'}</strong>
            <p>{item.name} · {rent ? `${days}일 대여` : '영구 소장'} · {money(currency, price)}</p>
            {rent && endsAt && <p>만료 {dateFormat.format(endsAt)}</p>}
            <button className="button button-outline" type="button" autoFocus onClick={onClose}>확인</button>
          </div> : owned ? (
            <>
              <ItemStatus owned />
              <p className="currency-note">상점 보관함에서 확인할 수 있어요.</p>
              {item.type === '스킨' && <a href={`${appHref}/profile`} className="button button-dark">내 미니홈피에서 적용</a>}
            </>
          ) : !available ? <p className="currency-note">판매가 종료됐어요.{endsAt && ` 대여는 ${dateFormat.format(endsAt)}까지 유지돼요.`}</p> : (
            <>
              {endsAt && <p className="currency-note">대여 만료 <time dateTime={new Date(endsAt).toISOString()}>{dateFormat.format(endsAt)}</time></p>}
              {allowsRental && <div className="decor-tabs" role="group" aria-label="소유 방식">
                <button type="button" aria-pressed={!rent} onClick={() => setRent(false)}>영구 구매</button>
                <button type="button" aria-pressed={rent} onClick={() => setRent(true)}>대여</button>
              </div>}
              {rent && <label className="currency-dialog-field">대여 기간
                <select value={days} onChange={(event) => setDays(Number(event.target.value))}>
                  {rentalDays.map((day) => <option key={day} value={day}>{day}일 · {money('dew', decorPrice(item, 'dew', day))}</option>)}
                </select>
              </label>}
              {rent && endsAt && <p className="currency-note">현재 만료 시각부터 선택한 기간만큼 연장돼요.</p>}
              <dl className="decor-totals">
                <div><dt>{rent ? '대여 가격' : '영구 구매 가격'}</dt><dd>{money(currency, price)}</dd></div>
                {isMember && <div><dt>보유 {currencyNames[currency]}</dt><dd>{number.format(balance)}개</dd></div>}
              </dl>
              {isMember && !sufficient && <p role="status" className="shop-error">{currencyNames[currency]} 잔액이 부족해요.</p>}
              {isMember && error && <p role="alert" className="shop-error">{error}</p>}
              {isMember ? <button className="button button-dark" type="button" disabled={!sufficient} onClick={() => {
                if (onPurchase(item, currency, payment, price)) setCompleted(true);
              }}>{action}</button>
                : <button className="button button-dark" type="button" onClick={onAuth}>로그인하고 이용하기</button>}
            </>
          )}
          {available && <StoreActions source={currency} id={item.id} isMember={isMember} onAuth={onAuth} />}
          {isAdmin && item.state !== 'deleted' && <OperationsEditButton section="products" record={item} />}
          {available && !owned && item.prices.dew && <a className="section-shortcut decor-other-shop"
            href={`/shop/${currency === 'dew' ? 'maple' : 'dew'}?item=${item.id}#shop-catalog`}>
            {currency === 'dew' ? `단풍 ${number.format(item.prices.maple)}개로 영구 구매` : '이슬로 대여·영구 구매'}
            <Icon name="right" size={14} />
          </a>}
        </div>
      </div>
    </Dialog>
  );
}

export function DecorCatalog({ catalog, isAdmin, currency, wallet, now, isMember, appHref, onAuth, onPurchase, error, clearError }) {
  const linkedId = new URLSearchParams(window.location.search).get('item');
  const [selectedId, setSelectedId] = useState(linkedId);
  const [view, setView] = useState(() => isMember && new URLSearchParams(window.location.search).get('view') === 'inventory' ? 'inventory' : 'catalog');
  const filters = useFilterDraft({ group: '전체', type: '', query: '', sort: 'featured' });
  const { group, type, query, sort } = filters.applied;
  const [page, setPage] = useState(0);
  const lists = useShopLists(isMember);
  const inventory = view === 'inventory';
  const myItems = isMember ? catalog.filter((item) => ownsDecor(wallet, item.id) || activeRental(wallet, item.id, now)) : [];
  const selected = inventory ? myItems.find((item) => item.id === selectedId) : catalog.find((item) =>
    item.id === selectedId && item.state === 'active' && item.prices[currency]);
  const key = query.trim().toLocaleLowerCase('ko-KR');
  const items = inventory ? myItems : catalog.filter((item) => item.state === 'active' && item.prices[currency]);
  const within = (item, category) => category === '전체' || item.category === category || item.type === category;
  const grouped = items.filter((item) => within(item, group));
  const types = [...new Set(items.filter((item) => within(item, filters.draft.group)).map((item) => item.type))];
  const visible = grouped.filter((item) =>
    (!type || item.type === type) &&
    [item.name, item.category, item.type, ...(item.contents ?? [])].some((field) => field.toLocaleLowerCase('ko-KR').includes(key))
  );
  if (sort === 'name') visible.sort((first, second) => first.name.localeCompare(second.name, 'ko'));
  if (sort === 'low' || sort === 'high') visible.sort((first, second) =>
    ((first.prices[currency] ?? first.prices.maple) - (second.prices[currency] ?? second.prices.maple)) * (sort === 'low' ? 1 : -1));
  const pageCount = Math.ceil(visible.length / perPage);
  const currentPage = Math.max(0, Math.min(page, pageCount - 1));

  function show(view) {
    setView(view);
    filters.reset();
    setPage(0);
  }

  function showProduct(item) {
    clearError();
    setSelectedId(item?.id ?? null);
  }

  function closeProduct() {
    showProduct(null);
    if (linkedId) {
      const url = new URL(window.location.href);
      url.searchParams.delete('item');
      window.history.replaceState(window.history.state, '', url);
    }
  }

  return (
    <section className="decor-catalog" id="shop-catalog" aria-labelledby="decor-heading">
      <header className="decor-catalog-heading">
        <h2 id="decor-heading">꾸미기 상점</h2>
        <div className="decor-tabs" role="group" aria-label="상점 보기">
          <button type="button" aria-pressed={!inventory} onClick={() => show('catalog')}>상품 둘러보기</button>
          <button type="button" aria-pressed={inventory} onClick={() => { if (isMember) show('inventory'); else onAuth(); }}>내 보관함{isMember && ` ${myItems.length}`}</button>
        </div>
      </header>
      {isAdmin && <div className="operations-inline"><a className="button button-outline" href="/admin/products">상품 관리</a></div>}
      <PageFilters label="상품 검색 및 필터" onApply={() => { filters.apply(); setPage(0); }} onReset={() => { filters.reset(); setPage(0); }} controls={<div className="filter-fields">
        <div className="filter-options" role="group" aria-label="상품 분류">
          {groups.filter((name) => name !== '꾸미기 세트' || currency === 'maple' || inventory).map((name) => (
            <button className="button button-outline" type="button" key={name} aria-pressed={filters.draft.group === name} onClick={() => filters.edit({ group: name, type: '' })}>{name}</button>
          ))}
        </div>
          <label>상품 검색<input type="search" placeholder="상품명 또는 종류" value={filters.draft.query} onChange={(event) => filters.edit({ query: event.target.value })} /></label>
          <label>세부 종류<select value={filters.draft.type} disabled={!types.length} onChange={(event) => filters.edit({ type: event.target.value })}>
            <option value="">전체 종류</option>
            {types.map((name) => <option key={name}>{name}</option>)}
          </select></label>
          <label>정렬<select value={filters.draft.sort} onChange={(event) => filters.edit({ sort: event.target.value })}>
            <option value="featured">기본 순</option>
            <option value="name">가나다 순</option>
            <option value="low">낮은 가격 순</option>
            <option value="high">높은 가격 순</option>
          </select></label>
      </div>}>
      <p className="decor-count" role="status">{inventory ? '보관함' : '상품'} {number.format(visible.length)}개{visible.length > 0 && ` · ${currentPage + 1}/${pageCount}페이지`}</p>
      {visible.length ? <ul className="decor-grid">{visible.slice(currentPage * perPage, (currentPage + 1) * perPage).map((item) => (
        <ProductCard key={item.id} item={item} wallet={wallet} now={now} isMember={isMember} onAuth={onAuth} lists={lists} inventory={inventory}
          currency={item.prices[currency] ? currency : 'maple'} onShow={showProduct} />
      ))}</ul> : <p className="decor-empty">{inventory && !myItems.length ? '보관함에 대여 또는 구매한 상품이 없어요.' : '검색 조건에 맞는 상품이 없어요.'}</p>}
      <Pagination page={currentPage} count={pageCount} onChange={setPage} label="꾸미기 상품 페이지" />
      </PageFilters>
      {selected && <ProductDetails key={selected.id} item={selected} currency={selected.prices[currency] ? currency : 'maple'}
        isAdmin={isAdmin} isMember={isMember} wallet={wallet} now={now} appHref={appHref} onAuth={onAuth}
        onClose={closeProduct} onPurchase={onPurchase} error={error} />}
    </section>
  );
}
