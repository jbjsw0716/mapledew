import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Icon } from '../../../shared/ui/Icon';
import { Sticker } from '../../../shared/ui/Sticker';
import { demoHomes } from '../model/demoHomes';
import { homePath } from '../model/homeRoutes';
import './home-search.css';

const popularNicknames = ['봄이', '달콩', '여름', '가람'];
const suggestionLimit = 3;

// 닉네임으로 예시 홈피를 찾고 선택한 홈피를 연다.
export function HomeSearchDialog({ onClose, posts }) {
  const includeArticles = Boolean(posts);
  const searchRef = useRef(null);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = input.trim();
  const suggestions = query && showSuggestions ? demoHomes.filter((home) => home.nickname.includes(query) || home.title.includes(query)).slice(0, suggestionLimit) : [];
  const matches = search ? demoHomes.filter((home) => home.nickname.includes(search) || home.title.includes(search)) : [];
  const articles = includeArticles && search ? posts.filter((article) =>
    [article.title, article.summary, article.body].some((text) => text.toLocaleLowerCase('ko-KR').includes(search.toLocaleLowerCase('ko-KR')))
  ) : [];
  const resultCount = matches.length + articles.length;
  const activeSuggestion = suggestions[activeIndex];

  // 화면이 낮아 목록이 스크롤될 때도 키보드로 고른 후보가 보이게 한다.
  useEffect(() => {
    if (activeSuggestion) document.getElementById(`nickname-${activeSuggestion.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [activeSuggestion]);

  // 검색어를 확정하고 자동완성 목록을 닫는다.
  function searchFor(nickname) {
    setInput(nickname);
    setSearch(nickname);
    setShowSuggestions(false);
    setActiveIndex(-1);
  }

  // 검색어 양끝의 공백을 제거한 뒤 결과를 갱신한다.
  function handleSearch(event) {
    event.preventDefault();
    searchFor(activeSuggestion?.nickname ?? query);
  }

  // 입력에 따라 추천 닉네임을 갱신한다.
  function handleInput(event) {
    setInput(event.target.value);
    setSearch('');
    setShowSuggestions(true);
    setActiveIndex(-1);
  }

  // 방향키로 후보를 탐색하고 Escape로 추천 목록만 닫는다.
  function handleSuggestionKeys(event) {
    if (event.nativeEvent.isComposing || !suggestions.length) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setShowSuggestions(false);
      setActiveIndex(-1);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const offset = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((index) => index < 0 && offset < 0 ? suggestions.length - 1 : (index + offset + suggestions.length) % suggestions.length);
    }
  }

  return (
    <Dialog title={includeArticles ? '메이플듀 검색' : '홈피 찾기'} onClose={onClose} initialFocusRef={searchRef} icon="search" wide className="home-search-dialog">
      <div className="search-intro">
        <Sticker name={includeArticles ? 'open-diary' : 'house'} size={48} />
        <p className="dialog-message">{includeArticles ? '미니홈피 이름, 닉네임 또는 MapleDew 이야기의 글을 찾아보세요.' : '미니홈피 이름이나 닉네임으로 찾아보세요.'}</p>
      </div>
      <div className="home-search-form">
        <form className="search-form" role="search" aria-label={includeArticles ? '메이플듀 검색' : '미니홈피 검색'} onSubmit={handleSearch}>
          <label className="visually-hidden" htmlFor="nickname-search">검색어</label>
          <Icon name="search" size={20} />
          <input ref={searchRef} id="nickname-search" type="text" role="combobox" autoComplete="off" enterKeyHint="search"
            placeholder={includeArticles ? '미니홈피, 닉네임, 글 검색하기' : '미니홈피 이름 또는 닉네임'} value={input} onChange={handleInput} onKeyDown={handleSuggestionKeys}
            onBlur={() => { setShowSuggestions(false); setActiveIndex(-1); }}
            aria-autocomplete="list" aria-expanded={suggestions.length > 0}
            aria-controls={suggestions.length ? 'nickname-suggestions' : undefined}
            aria-activedescendant={activeSuggestion ? `nickname-${activeSuggestion.id}` : undefined} />
          <button className="button button-dark" type="submit">검색</button>
        </form>
      </div>
      <div className="home-search-results">
        {suggestions.length > 0 && (
          <ul id="nickname-suggestions" className="nickname-suggestions" role="listbox" aria-label="닉네임 자동완성">
            {suggestions.map((home, index) => (
              <li key={home.id} id={`nickname-${home.id}`} role="option" aria-selected={activeIndex === index}
                onMouseDown={(event) => event.preventDefault()} onClick={() => searchFor(home.nickname)}>
                {home.nickname}<span>{home.title}</span>
              </li>
            ))}
          </ul>
        )}
      {!search && !query && (
        <section className="popular-searches" aria-labelledby="popular-nicknames-title">
          <h3 id="popular-nicknames-title">인기 검색어 <span className="sample-label">예시</span></h3>
          <ul>{popularNicknames.map((nickname) => (
            <li key={nickname}><button className="button button-outline" type="button" onClick={() => searchFor(nickname)}>{nickname}</button></li>
          ))}</ul>
        </section>
      )}
      {search && (
        <div className="search-summary">
          <p role="status">‘{search}’ 검색 결과 {resultCount}개</p>
          <button className="button button-text" type="button" onClick={() => { searchFor(''); searchRef.current.focus(); }}>검색 초기화</button>
        </div>
      )}
      {search && matches.length > 0 && (
        <ul className="home-cards" aria-label="미니홈피 검색 결과">
          {matches.map((home) => (
            <li key={home.id}>
              <a className={`home-card home-card-${home.theme}`} href={homePath(home.id)}>
                <span className="card-avatar" aria-hidden="true">{home.initial}</span>
                <span className="card-copy"><strong>{home.title}</strong><span>{home.nickname}의 미니홈피</span></span>
                <span className="card-arrow"><Icon name="diagonal" size={17} /></span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {articles.length > 0 && (
        <ul className="home-cards" aria-label="MapleDew 이야기 검색 결과">
          {articles.map((article) => (
            <li key={article.id}>
              <a className="home-card search-article" href={`/stories/${article.id}`}>
                <span className="card-avatar"><Icon name={article.icon} size={22} /></span>
                <span className="card-copy"><strong>{article.title}</strong><span>MapleDew 이야기 · {article.category}</span></span>
                <span className="card-arrow"><Icon name="diagonal" size={17} /></span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {search && !resultCount && (
        <p className="empty-state">검색 결과가 없어요. 다른 검색어로 찾아보세요.</p>
      )}
      </div>
    </Dialog>
  );
}
