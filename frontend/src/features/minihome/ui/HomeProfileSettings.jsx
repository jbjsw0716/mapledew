import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { demoHomes } from '../model/demoHomes';
import { homePath } from '../model/homeRoutes';
import { defaultPortrait, homeSkins } from '../model/homeDemoContent';
import { canUseSkin } from '../../shop/model/demoWallet';
import { RoomEditor } from './HomeRoom';
import { MiniHomeProfile } from './MiniHomeProfile';

// 브라우저 탭에서 폴더와 사진을 구분할 식별자를 만든다.
function createLocalId() {
  return crypto.getRandomValues(new Uint32Array(2)).join('-');
}

// 업로드 파일을 프로필용 크기로 변환한다.
async function readPortrait(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error('10MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.');
  }
  const photo = await createImageBitmap(file);
  try {
    const crop = Math.min(photo.width, photo.height);
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 360;
    canvas.getContext('2d').drawImage(photo, (photo.width - crop) / 2, (photo.height - crop) / 2, crop, crop, 0, 0, 360, 360);
    return canvas.toDataURL('image/webp', 0.82);
  } finally {
    photo.close();
  }
}

// 방문 지표, 일촌 관리와 프로필 사진·미니룸 편집을 제공한다.
export function HomeProfileSettings({ home, stats, settings, onUpdate, canEdit, skinAccess }) {
  const friends = demoHomes.filter((item) => item.id !== home.id).slice(0, 3);
  const [folderName, setFolderName] = useState('');
  const [openFolderId, setOpenFolderId] = useState(null);
  const [manageFriends, setManageFriends] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const folders = [{ id: 'default', name: '기본 프로필', photos: [{ id: 'portrait', source: defaultPortrait, name: '기본 인물 사진' }] }, ...settings.folders];
  const folder = folders.find((item) => item.id === openFolderId);

  // 중복 이름을 확인하고 새 사진 폴더를 연다.
  function createFolder(event) {
    event.preventDefault();
    const name = folderName.trim();
    if (!name || folders.some((item) => item.name === name)) {
      setError('새 폴더 이름을 입력해 주세요.');
      return;
    }
    const id = createLocalId();
    if (onUpdate((current) => ({ ...current, folders: [...current.folders, { id, name, photos: [] }] }))) {
      setFolderName('');
      setError('');
      setOpenFolderId(id);
    }
  }

  // 새 사진을 열려 있는 폴더에 저장한다.
  async function upload(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const source = await readPortrait(file);
      const photo = { id: createLocalId(), name: file.name, source };
      const saved = onUpdate((current) => ({
        ...current,
        folders: current.folders.map((item) => item.id === folder.id ? { ...item, photos: [...item.photos, photo] } : item),
      }));
      if (!saved) setError('이 탭에 사진을 저장할 공간이 부족해요.');
    } catch (failure) {
      setError(failure.message || '사진을 읽을 수 없어요.');
    } finally {
      setLoading(false);
    }
  }

  // 선택한 예시 일촌을 해제하거나 복구한다.
  function toggleFriend(id) {
    onUpdate((current) => ({
      ...current,
      removedFriends: current.removedFriends.includes(id) ? current.removedFriends.filter((item) => item !== id) : [...current.removedFriends, id],
    }));
  }

  return (
    <>
      <h2 className="preview-section-title">프로필</h2>
      <div className="home-profile-summary">
        <MiniHomeProfile home={home} portrait={settings.portrait} />
        <dl className="home-profile-stats">
          {canEdit && <div><dt>일촌</dt><dd>{friends.length - settings.removedFriends.length}명</dd></div>}
          <div><dt>오늘 방문</dt><dd>{stats.today}명</dd></div>
          <div><dt>전체 방문</dt><dd>{stats.total}명</dd></div>
        </dl>
      </div>
      {canEdit && <section className="home-subsection" id="home-friends">
        <h3>일촌 목록</h3>
        <div className="home-inline-links">{friends.filter((item) => !settings.removedFriends.includes(item.id)).map((item) => (
          <a key={item.id} href={homePath(item.id)}>{item.nickname}</a>
        ))}</div>
        {canEdit && <button className="button button-outline" type="button" onClick={() => setManageFriends(true)}>일촌 관리</button>}
      </section>}
      {canEdit && <>
        <section className="home-subsection">
          <h3>프로필 사진 관리</h3>
          <p className="home-muted">프로필 사진과 폴더는 현재 브라우저 탭에 저장돼요.</p>
          <div className="home-folder-list">{folders.map((item) => (
            <button key={item.id} type="button" onClick={() => { setError(''); setOpenFolderId(item.id); }}>{item.name} <small>{item.photos.length}장</small></button>
          ))}</div>
          <form className="home-inline-form" onSubmit={createFolder}>
            <input aria-label="새 폴더 이름" placeholder="새 폴더 이름" value={folderName} maxLength={24} onChange={(event) => setFolderName(event.target.value)} />
            <button type="submit">폴더 만들기</button>
          </form>
        </section>
        <section className="home-subsection" id="cozy-room-settings">
          <h3>미니룸 꾸미기</h3>
          <RoomEditor room={settings.roomLayout} onUpdate={onUpdate} />
        </section>
        <section className="home-subsection">
          <h3>스킨 꾸미기</h3>
          <p className="home-muted">소장한 스킨을 내 미니홈피에 적용할 수 있어요.</p>
          <div className="home-skin-options">{homeSkins.map((skin) => {
            const available = !skin.premium || (skinAccess && canUseSkin(skinAccess.wallet, skin, skinAccess.now));
            const swatch = skin.preview ? <img className="skin-swatch" src={skin.preview} alt="" loading="lazy" width="160" height="80" />
              : <span className={`skin-swatch home-skin-${skin.id}`} />;
            if (!available) return <a key={skin.id} href={`/shop/maple?item=${skin.id}#shop-catalog`}>{swatch}<span>{skin.label}</span><small>단풍으로 영구 구매</small></a>;
            return <button key={skin.id} type="button" aria-pressed={(skinAccess?.active ?? settings.skin) === skin.id}
              onClick={() => skinAccess ? skinAccess.select(skin.id) : onUpdate((current) => ({ ...current, skin: skin.id }))}>
              {swatch}<span>{skin.label}</span>
            </button>;
          })}</div>
        </section>
        {error && !folder && <p role="alert">{error}</p>}
      </>}
      {folder && <Dialog title={folder.name} onClose={() => setOpenFolderId(null)} wide>
        {folder.id !== 'default' && <label className="home-upload">
          사진 업로드 <input type="file" accept="image/jpeg,image/png,image/webp" disabled={loading} onChange={upload} />
        </label>}
        {loading && <p role="status">사진을 준비하고 있어요.</p>}
        {error && <p role="alert">{error}</p>}
        {!folder.photos.length && <p className="home-muted">폴더에 사진을 추가해 보세요.</p>}
        <div className="home-room-options">{folder.photos.map((photo) => (
          <button type="button" key={photo.id} aria-label={`${photo.name} 프로필 사진으로 적용`}
            aria-pressed={settings.portrait === photo.source}
            onClick={() => { if (onUpdate((current) => ({ ...current, portrait: photo.source }))) setOpenFolderId(null); }}>
            <img src={photo.source} alt="" /><span>{settings.portrait === photo.source ? '적용 중' : '프로필로 적용'}</span>
          </button>
        ))}</div>
      </Dialog>}
      {manageFriends && <Dialog title="일촌 관리 체험" onClose={() => setManageFriends(false)}>
        <ul className="home-friend-list">{friends.map((friend) => (
          <li key={friend.id}><span>{friend.nickname}</span><button className="button button-outline" type="button"
            onClick={() => toggleFriend(friend.id)}>{settings.removedFriends.includes(friend.id) ? '일촌 복구' : '일촌 해제'}</button></li>
        ))}</ul>
      </Dialog>}
    </>
  );
}
