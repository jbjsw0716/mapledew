import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Pagination } from '../../../shared/ui/Pagination';
import { PageFilters, useFilterDraft } from '../../../shared/ui/PageFilters';
import { ShopItemActions, StoreActions, useShopLists } from '../../shop/ui/StoreActions';
import { PreviewTrackButton, TrackInfo, useTrackPreview } from './TrackInfo';
import { Icon } from '../../../shared/ui/Icon';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { demoTracks } from '../model/demoTracks';
import { buyDemoTrack, readMusicWallet, selectDemoBackground } from '../model/musicShop';
import './jukebox-shop.css';

const genres = [...new Set(demoTracks.map((track) => track.genre))].sort((a, b) => a.localeCompare(b, 'ko'));
const pageSize = 10;
const sorters = {
  title: (first, second) => first.title.localeCompare(second.title, 'ko'),
  ascending: (first, second) => first.price - second.price,
  descending: (first, second) => second.price - first.price,
  popular: (first, second) => second.homeCount - first.homeCount,
  recommended: (first, second) => second.purchaseCount - first.purchaseCount,
};

// 곡 검색, 구매 확인, 보관함과 배경음악 설정을 연결한다.
export function JukeboxPage({ myHomeHref, onAccount, onAuth }) {
  const noticeRef = useRef(null);
  const [wallet, setWallet] = useState(readMusicWallet);
  const lists = useShopLists(Boolean(myHomeHref));
  const [view, setView] = useState('catalog');
  const trackFilters = useFilterDraft({ query: '', genre: '', sort: 'popular' });
  const { query, genre, sort } = trackFilters.applied;
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState(() => demoTracks.find((track) => track.id === new URLSearchParams(location.search).get('item')) ?? null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const keyword = query.trim().toLowerCase();
  const visibleTracks = demoTracks.filter((track) => view === 'library'
    ? wallet.purchasedIds.includes(track.id)
    : (!genre || track.genre === genre) && `${track.title} ${track.artist}`.toLowerCase().includes(keyword)
  ).sort(sorters[view === 'catalog' ? sort : 'popular']);
  const preview = useTrackPreview(`${view}:${keyword}:${genre}:${sort}:${page}`);

  useEffect(() => {
    function restore(event) { if (event.persisted) setWallet(readMusicWallet()); }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  function changeView(next) {
    setView(next);
    setPage(0);
  }

  // 구매 확인창을 열 때 이전 처리 결과를 지운다.
  function openPurchase(track) {
    setNotice('');
    setError('');
    setPending(track);
  }

  // 체험 구매를 확정하고 보관함에 반영한다.
  function confirmPurchase() {
    try {
      setWallet(buyDemoTrack(pending));
      setNotice(`‘${pending.title}’이(가) 보관함에 추가됐어요.`);
      setPending(null);
      requestAnimationFrame(() => noticeRef.current?.focus());
    } catch (purchaseError) {
      setError(purchaseError.message || '구매를 처리하지 못했어요.');
    }
  }

  // 선택한 곡을 체험 홈피에 지정하거나 현재 설정을 해제한다.
  function toggleBackground(track) {
    const isSelected = wallet.selectedId === track.id;
    try {
      setWallet(selectDemoBackground(isSelected ? '' : track.id));
      setNotice(isSelected ? '배경음악 설정을 해제했어요.' : `‘${track.title}’을(를) 내 미니홈피 배경음악으로 설정했어요.`);
    } catch (selectionError) {
      setNotice(selectionError.message || '배경음악을 설정하지 못했어요.');
    }
  }

  const filters = (
        <div className="filter-fields" role="search" aria-label="구매할 음악 검색">
          <label className="shop-query">
            <span>곡 또는 아티스트</span>
            <input type="search" value={trackFilters.draft.query} onChange={(event) => trackFilters.edit({ query: event.target.value })} placeholder="예: 주황빛 오후" />
          </label>
          <label>
            <span>장르</span>
            <select value={trackFilters.draft.genre} onChange={(event) => trackFilters.edit({ genre: event.target.value })}>
              <option value="">전체 장르</option>
              {genres.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>정렬</span>
            <select value={trackFilters.draft.sort} onChange={(event) => trackFilters.edit({ sort: event.target.value })}>
              <option value="title">가나다 순 (곡 제목)</option>
              <option value="ascending">낮은 가격 순</option>
              <option value="descending">높은 가격 순</option>
              <option value="popular">인기 순 (홈피 사용)</option>
              <option value="recommended">추천 순 (구매 횟수)</option>
            </select>
          </label>
        </div>
  );
  const results = <>
      {view === 'library' && (
        <div className="shop-library-heading">
          <h2>구매한 음악</h2>
          {myHomeHref ? <a className="section-shortcut" href={myHomeHref}>내 미니홈피 <Icon name="diagonal" size={12} /></a>
            : <button className="section-shortcut" type="button" onClick={onAccount}>내 미니홈피 체험 <Icon name="diagonal" size={12} /></button>}
        </div>
      )}
      {view === 'catalog' && <p className="shop-result-count" role="status">음악 {visibleTracks.length}곡</p>}
      {visibleTracks.length > 0 ? (
        <ul className="shop-tracks">
          {visibleTracks.slice(page * pageSize, (page + 1) * pageSize).map((track) => {
            const owned = wallet.purchasedIds.includes(track.id);
            const selected = wallet.selectedId === track.id;
            return (
              <li key={track.id} className="shop-track">
                <TrackInfo track={track}>{selected && <span className="shop-selected">배경음악 설정됨</span>}</TrackInfo>
                <div className="shop-track-controls">
                  <PreviewTrackButton track={track} preview={preview} />
                  {view === 'catalog' && <ShopItemActions source="jukebox" id={track.id} isMember={Boolean(myHomeHref)}
                    onAuth={onAuth} lists={lists} label={track.title} />}
                </div>
                {view === 'library' ? (
                  <button type="button" className="button button-outline shop-action" onClick={() => toggleBackground(track)}>
                    {selected ? '설정 해제' : '배경음악 설정'}<span className="visually-hidden"> {track.title}</span>
                  </button>
                ) : owned ? (
                  <button type="button" className="button button-outline shop-action" onClick={() => openPurchase(track)}>상세<span className="visually-hidden"> {track.title}</span></button>
                ) : (
                  <div className="shop-price">
                    <span>단풍 {track.price}개</span>
                    <button type="button" className="button button-dark shop-action" onClick={() => openPurchase(track)}>구매<span className="visually-hidden"> {track.title}</span></button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-state">{view === 'library' ? '아직 구매한 음악이 없어요. 음악 둘러보기에서 곡을 골라보세요.' : '조건에 맞는 곡이 없어요. 검색어나 장르를 바꿔 보세요.'}</p>
      )}
      {preview.error && <p className="preview-error" role="status">예시 음원을 재생할 수 없어요.</p>}
      <Pagination page={page} count={Math.ceil(visibleTracks.length / pageSize)} onChange={setPage} label="주크박스 음악 페이지" groupSize={10} />
  </>;

  return (
    <section className="jukebox-shop container" aria-labelledby="jukebox-title">
      <OfficialBanner id="jukebox-title" title="주크박스" eyebrow="미니홈피 음악 상점"
        art="jukebox" icon="turntable" description="내 홈피에 어울리는 배경음악을 골라보세요.">
        {myHomeHref && <p className="shop-wallet"><span>체험 단풍</span> <strong>{wallet.balance.toLocaleString('ko-KR')}개</strong></p>}
      </OfficialBanner>
      <div className="shop-navigation">
        <div className="shop-tabs" role="group" aria-label="주크박스 메뉴">
          <button type="button" aria-pressed={view === 'catalog'} onClick={() => changeView('catalog')}>음악 둘러보기</button>
          <button type="button" aria-pressed={view === 'library'} onClick={() => myHomeHref ? changeView('library') : onAuth()}>내 보관함 {myHomeHref && <span>{wallet.purchasedIds.length}</span>}</button>
        </div>
        <a className="section-shortcut" href="/rankings/music">인기 음악 <Icon name="diagonal" size={12} /></a>
      </div>
      <p className="shop-footnote">곡 길이와 구매 순위는 예시 데이터예요. 미리듣기는 7초 예시 음원을 재생해요.</p>
      {notice && <p className="shop-notice" ref={noticeRef} tabIndex={-1} role="status">{notice}</p>}
      {view === 'catalog' ? <PageFilters controls={filters} onApply={() => { trackFilters.apply(); setPage(0); }} onReset={() => { trackFilters.reset(); setPage(0); }}>{results}</PageFilters> : results}
      {pending && (
        <Dialog title="음악 상세" onClose={() => setPending(null)} icon="music">
          <p className="shop-confirm-title"><strong>{pending.title}</strong><span>{pending.artist} · {pending.genre}</span></p>
          {myHomeHref && <dl className="shop-checkout">
            <div><dt>보유 단풍</dt><dd>{wallet.balance}개</dd></div>
            <div><dt>구매에 사용할 단풍</dt><dd>{pending.price}개</dd></div>
            {wallet.balance >= pending.price && <div><dt>구매 후 잔액</dt><dd>{wallet.balance - pending.price}개</dd></div>}
          </dl>}
          {myHomeHref && !wallet.purchasedIds.includes(pending.id) && wallet.balance < pending.price && <p className="shop-error">체험 단풍 잔액이 부족해요.</p>}
          <StoreActions source="jukebox" id={pending.id} isMember={Boolean(myHomeHref)} onAuth={onAuth} />
          {error && <p className="shop-error" role="alert">{error}</p>}
          <div className="shop-checkout-actions">
            <button type="button" className="button button-outline" onClick={() => setPending(null)}>취소</button>
            {!myHomeHref ? <button type="button" className="button button-dark" onClick={onAuth}>로그인하고 구매</button>
              : wallet.purchasedIds.includes(pending.id) ? <span>구매 완료</span>
              : <button type="button" className="button button-dark" onClick={confirmPurchase} disabled={wallet.balance < pending.price}>체험 구매</button>}
          </div>
        </Dialog>
      )}
    </section>
  );
}
