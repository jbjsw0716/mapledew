import { useEffect, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { getInstallState, promptInstall, subscribeInstall } from '../model/install';

// 설치 대화상자와 브라우저별 수동 설치 경로를 표시한다.
export function InstallDialog({ onClose, appHref }) {
  const [state, setState] = useState(getInstallState);
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(false);
  const ready = state.standalone || state.installed || status === 'accepted';

  useEffect(() => subscribeInstall(() => setState(getInstallState())), []);

  // 네이티브 설치 창의 수락 및 취소 결과를 안내한다.
  async function install() {
    setPending(true);
    setStatus(await promptInstall());
    setPending(false);
  }

  return (
    <Dialog title={ready ? '미니홈피 앱 열기' : '미니홈피 앱 설치'} icon="home" onClose={onClose}>
      {ready ? (
        <p className="dialog-message">기기의 홈 화면이나 앱 목록에서 <strong>미니홈피</strong> 아이콘을 눌러 열 수 있어요.</p>
      ) : (
        <>
          <p className="dialog-message">이 미니홈피 페이지에서 앱을 설치하면 홈 화면이나 앱 목록에서 내 홈피를 바로 열 수 있어요.</p>
          <dl className="install-manual">
            <div><dt>PC · Chrome</dt><dd>주소창의 설치 아이콘을 누르거나 ⋮ → 전송, 저장, 공유 → 페이지를 앱으로 설치를 선택하세요.</dd></div>
            <div><dt>PC · Edge</dt><dd>주소창의 설치 아이콘을 누르거나 ⋯ → 앱 → 이 사이트를 앱으로 설치를 선택하세요.</dd></div>
            <div><dt>Android · Chrome</dt><dd>⋮ → 홈 화면에 추가 → 설치를 선택하세요.</dd></div>
            <div><dt>iPhone · Safari</dt><dd>공유 → 홈 화면에 추가 → 웹 앱으로 열기 → 추가를 선택하세요.</dd></div>
          </dl>
        </>
      )}
      {status === 'dismissed' && <p className="dialog-message" role="status">설치를 취소했어요. 브라우저에서도 이어서 이용할 수 있어요.</p>}
      {status === 'unavailable' && <p className="dialog-message" role="status">이 브라우저에서는 설치 창을 바로 열 수 없어요. 위의 기기별 방법을 따라 설치해 주세요.</p>}
      <div className="install-dialog-actions">
        {!ready && <button className="button button-dark" type="button" disabled={pending} onClick={install}>{pending ? '설치 선택 대기 중' : '앱 설치'}</button>}
        <a className="button button-outline" href={appHref}>{state.standalone ? '내 미니홈피 열기' : '브라우저에서 열기'}</a>
      </div>
    </Dialog>
  );
}
