import { useRef, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Icon } from '../../../shared/ui/Icon';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { readDemoWallet } from '../../shop/model/demoWallet';
import { AccountErrors, AccountField } from './AccountFields';
import { SignupForm } from './SignupForm';
import { demoAccount, demoAdmin, demoIdentity, getDemoRole, getDemoLinks, providers, readDemoProfile, saveDemoLink, verifyDemoPassword } from '../model/demoAccount';
import { InquiryInbox } from '../../support/ui/InquiryInbox';
import { PurchaseHistory, ShoppingLists } from '../../shop/ui/ShoppingLists';
import { shopListTabs } from '../../shop/model/shopLists';
import { AccountEditing } from './AccountEditing';
import { AccountRecovery } from './AccountRecovery';
import { MemberReports, WithdrawAccount } from './AccountAccess';
import { demoMemberStatus } from '../../support/model/demoModeration';
import { PaymentDialog } from '../../shop/ui/PaymentPage';
import './account-page.css';

function ProviderLogo({ id, size }) {
  const file = id === 'naver' ? 'naver-official-icon' : `${id}-signin`;
  return <img className="provider-logo" data-provider={id} src={`/brand/${file}.png`} alt="" width={size} height={size} />;
}

// 폼 입력을 검사한 뒤 준비된 예시 계정에만 로그인한다.
function LoginForm({ onStartDemo }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [verifying, setVerifying] = useState(false);
  const summary = useRef(null);

  // 잘못된 로그인에는 필드 오류나 공통 실패 메시지를 표시한다.
  async function submit(event) {
    event.preventDefault();
    if (verifying) return;
    const issues = {};
    if (!username.trim()) issues.username = '아이디를 입력해 주세요.';
    if (!password) issues.password = '비밀번호를 입력해 주세요.';
    if (!Object.keys(issues).length) {
      const id = username.trim().toLowerCase();
      setVerifying(true);
      try {
        const role = id === demoAdmin.username ? 'admin' : id === demoAccount.username ? 'member' : null;
        if (role && await verifyDemoPassword(password, role)) {
          if (demoMemberStatus(id) !== 'active') issues.form = '이용이 제한된 체험 계정이에요. 고객센터에서 이용 상태를 확인해 주세요.';
          else { setPassword(''); onStartDemo(role); return; }
        }
      } catch {
        issues.form = '이 브라우저에서 로그인 정보를 확인할 수 없어요.';
      } finally {
        setVerifying(false);
      }
      issues.form ??= '아이디 또는 비밀번호를 다시 확인해 주세요.';
    }
    setErrors(issues);
    requestAnimationFrame(() => summary.current?.focus());
  }

  return (
    <form noValidate className="account-form" onSubmit={submit}>
      <AccountErrors errors={errors} summaryRef={summary} />
      <AccountField name="username" title="아이디" icon="profile" autoComplete="username" autoCapitalize="none" value={username} error={errors.username}
        onChange={(event) => { setUsername(event.target.value); setErrors((current) => ({ ...current, username: undefined, form: undefined })); }} required />
      <AccountField name="password" title="비밀번호" autoComplete="current-password" password value={password} error={errors.password}
        onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined, form: undefined })); }} required />
      <button className="button button-dark account-submit" type="submit" disabled={verifying}>{verifying ? '확인 중' : '로그인'}</button>
    </form>
  );
}

// 이메일이 중복된 가상 소셜 계정을 기존 계정에서 확인하고 연결한다.
function LinkedAccounts({ requested }) {
  const [links, setLinks] = useState(getDemoLinks);
  const [selected, setSelected] = useState(requested);
  const [status, setStatus] = useState('');

  // 선택한 제공자 연동의 확인 결과를 반영한다.
  function confirm() {
    try {
      const connected = !links.includes(selected.id);
      setLinks(saveDemoLink(selected.id, connected));
      setStatus(`${selected.name} 예시 계정 ${connected ? '연결' : '연결 해제'}를 완료했어요.`);
      setSelected(null);
    } catch {
      setStatus('브라우저에서 연결 상태를 저장하지 못했어요.');
      setSelected(null);
    }
  }

  return (
    <>
      <ul className="account-links-list">{providers.map((provider) => (
        <li key={provider.id} data-provider={provider.id}><span className="account-provider-info"><ProviderLogo id={provider.id} size={42} />
          <span><strong>{provider.name}</strong><small>{links.includes(provider.id) ? '예시 계정 연결됨' : '연결 가능한 예시 계정'}</small></span></span>
          <button className="button button-outline" type="button" onClick={() => setSelected(provider)}>{links.includes(provider.id) ? '연결 해제' : '예시 연결'}</button></li>
      ))}</ul>
      {status && <p role="status">{status}</p>}
      {selected && <Dialog title={`${selected.name} 예시 계정`} onClose={() => setSelected(null)}>
        <p className="dialog-message">메이플듀 계정과 이메일이 같은 가상 소셜 계정이에요. 이 연결은 현재 브라우저의 예시 계정에 적용돼요.</p>
        <p className="dialog-message">{demoIdentity(getDemoRole())?.email}</p>
        <button className="button button-dark" type="button" onClick={confirm}>{links.includes(selected.id) ? '연결 해제 확인' : '계정 연결 확인'}</button>
      </Dialog>}
    </>
  );
}

const accountGroups = [
  ['profile', '계정 정보'], ['security', '보안·연결'], ['wallet', '재화'], ['favorites', '쇼핑'], ['inquiries', '1:1 문의'],
];
const shoppingTabs = [...shopListTabs.map(({ id, name }) => [id, name]), ['orders', '구매 내역']];

export function AccountPage({ type, isMember, appHref, onStartDemo, onAuth, onClose, link }) {
  const [provider, setProvider] = useState(null);
  const [nickname, setNickname] = useState(() => readDemoProfile().nickname);
  const [editing, setEditing] = useState(null);
  const [saved, setSaved] = useState('');
  const [chargeOpen, setChargeOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const signup = type === 'signup';
  const action = signup ? '가입' : '로그인';

  if (type.startsWith('recover-')) {
    return <AccountRecovery mode={type} onClose={onClose} onLogin={() => onAuth('login')} />;
  }

  if (type === 'account') {
    const identity = demoIdentity(getDemoRole());
    const params = new URLSearchParams(location.search);
    const requested = providers.find((item) => item.id === params.get('link'));
    const desired = params.get('tab');
    const tab = [...accountGroups, ...shoppingTabs].some(([id]) => id === desired) ? desired
      : requested ? 'security' : params.has('inquiry') || location.hash === '#inquiries' ? 'inquiries' : 'profile';
    const shopping = shoppingTabs.some(([id]) => id === tab);
    const wallet = readDemoWallet();
    return (
      <section className={`account-page container${isMember ? ' my-account' : ''}`} aria-labelledby="account-title">
        <OfficialBanner className="account-card" id="account-title" title="내 정보" eyebrow="MapleDew 계정"
          art="account" icon="policy" description={isMember ? '계정 정보와 보유 재화를 확인하고, 소셜 연결과 1:1 문의 내역을 관리하세요.' : undefined}>
          {!isMember && <button type="button" className="button button-dark" onClick={() => onAuth('login')}>로그인</button>}
        </OfficialBanner>
        {isMember && <>
          <nav className="my-account-nav" aria-label="내 정보 분류">
            {accountGroups.map(([id, title]) => <a key={id} className="button button-outline" href={`/account?tab=${id}`}
              aria-current={(id === tab || (id === 'favorites' && shopping)) ? 'page' : undefined}>{title}</a>)}
          </nav>
          {saved && <p role="status" className="shop-notice">{saved}</p>}
          {tab === 'profile' && (
          <section className="account-card" aria-labelledby="my-account-profile">
            <h2 id="my-account-profile"><Icon name="profile" size={21} /> 계정 정보</h2>
            <dl className="my-account-profile">
              <div><dt>닉네임</dt><dd>{nickname}</dd></div>
              <div><dt>아이디</dt><dd>{identity?.username}</dd></div>
              <div><dt>이메일</dt><dd>{identity?.email}</dd></div>
            </dl>
            <div className="store-actions"><button className="button button-outline" type="button" onClick={() => setEditing('nickname')}>닉네임 수정</button>
              <a className="button button-outline" href={appHref}><Icon name="home" size={17} />내 미니홈피</a></div>
          </section>)}
          {tab === 'profile' && <MemberReports nickname={nickname} />}
          {tab === 'wallet' && (
          <section className="account-card" aria-labelledby="my-account-wallet">
            <h2 id="my-account-wallet"><Icon name="drop" size={21} /> 체험 잔액</h2>
            <dl className="my-account-wallet">
              <div><dt>이슬</dt><dd>{wallet.dewBalance.toLocaleString('ko-KR')}개</dd><dd><a href="/shop/dew">이슬 상점 <Icon name="right" size={14} /></a></dd></div>
              <div><dt>단풍</dt><dd>{wallet.balance.toLocaleString('ko-KR')}개</dd><dd><a href="/shop/maple">단풍 상점 <Icon name="right" size={14} /></a></dd></div>
            </dl>
            <div className="my-account-wallet-actions">
              <a className="button button-outline" href="/shop/maple?view=inventory#shop-catalog">꾸미기 보관함</a>
              <button className="button button-outline" type="button" aria-haspopup="dialog" onClick={() => setChargeOpen(true)}>단풍 충전</button>
            </div>
            <p className="home-muted">적립·교환·구매·대여 내역은 현재 탭에 저장돼요.</p>
          </section>)}
          {tab === 'security' && <div className="my-account-grid">
          <section className="account-card my-account-connections">
            <h2>비밀번호</h2><button className="button button-outline" type="button" onClick={() => setEditing('password')}>비밀번호 변경</button>
          </section>
          <section className="account-card my-account-connections" aria-labelledby="my-account-connections">
            <h2 id="my-account-connections"><Icon name="lock" size={20} /> 통합 계정</h2>
            <p className="account-caption">소셜 계정을 연결하거나 해제할 수 있어요. 현재는 예시 계정으로 체험할 수 있어요.</p>
            <LinkedAccounts requested={requested} />
          </section>
          <section className="account-card my-account-connections" aria-labelledby="withdraw-heading">
            <h2 id="withdraw-heading">회원탈퇴</h2>
            <p className="account-caption">탈퇴 범위를 확인하고 비밀번호를 다시 입력해 주세요.</p>
            <button type="button" className="button button-outline" aria-haspopup="dialog" onClick={() => setWithdrawOpen(true)}>회원탈퇴</button>
          </section>
          </div>}
          {tab === 'inquiries' && <InquiryInbox role="member" />}
          {shopping && <>
            <nav className="my-account-nav my-account-shop-nav" aria-label="내 쇼핑 목록">
              {shoppingTabs.map(([id, title]) => <a key={id} className="button button-outline" href={`/account?tab=${id}`} aria-current={id === tab ? 'page' : undefined}>{title}</a>)}
            </nav>
            {tab === 'orders' ? <PurchaseHistory /> : <ShoppingLists tab={tab} isMember={isMember} />}
          </>}
          {editing && <AccountEditing field={editing} nickname={nickname} onClose={() => setEditing(null)} onSave={(value) => {
            setNickname(value);
            setSaved('닉네임을 수정했어요.');
            setEditing(null);
          }} />}
          {chargeOpen && <PaymentDialog isMember={isMember} onAuth={() => onAuth('login')} onClose={() => setChargeOpen(false)} />}
          {withdrawOpen && <WithdrawAccount onClose={() => setWithdrawOpen(false)} />}
        </>}
      </section>
    );
  }

  const requested = providers.find((item) => item.id === link);
  return (
    <Dialog title={signup ? '회원가입' : '로그인'} icon="profile" className="account-dialog" onClose={onClose}>
      {provider ? <>
        <h3 className="account-method-title">{provider.name} {action} 안내</h3>
        <p className="dialog-message">소셜 인증은 연동 준비 중이에요. 예시 메이플듀 계정으로 연결 흐름을 확인할 수 있어요.</p>
        <div className="account-footer">
          {isMember ? <a className="button button-dark" href={`/account?link=${provider.id}`}>예시 계정 연결</a>
            : <button type="button" className="button button-dark" onClick={() => { onAuth('login', provider.id); setProvider(null); }}>기존 계정으로 로그인</button>}
          <button className="button button-text" type="button" onClick={() => setProvider(null)}>돌아가기</button>
        </div>
      </> : <>
        <p className="account-caption">검토용 계정 화면이에요. 실제 개인정보 대신 예시 값을 사용해 주세요.</p>
        {requested && <p className="account-caption">로그인하면 {requested.name} 예시 계정 연결 화면이 열려요.</p>}
        {signup ? <SignupForm onStartDemo={() => onStartDemo()} /> : <LoginForm onStartDemo={(role) => onStartDemo(requested?.id, role)} />}
        {!signup && <div className="account-recovery-links">
          <button type="button" className="account-switch" onClick={() => onAuth('recover-id')}>아이디 찾기</button>
          <button type="button" className="account-switch" onClick={() => onAuth('recover-password')}>비밀번호 재설정</button>
        </div>}
        {!signup && <details className="account-example"><summary>예시 로그인 입력값</summary>
          <p>회원 아이디 <code>{demoAccount.username}</code><br />{readDemoProfile('member').credential ? '이 브라우저에서 변경한 비밀번호로 로그인하세요.' : <>비밀번호 <code>{demoAccount.password}</code></>}</p>
          <p>운영자 아이디 <code>{demoAdmin.username}</code><br />{readDemoProfile('admin').credential ? '이 브라우저에서 변경한 비밀번호로 로그인하세요.' : <>비밀번호 <code>{demoAdmin.password}</code></>}</p>
        </details>}
        <h3 className="account-method-title" id="account-providers">소셜 계정으로 {action}</h3>
        <div className="account-provider-list" role="group" aria-labelledby="account-providers">
          {providers.map((item) => <button className={`button provider-${item.id}`} key={item.id} type="button" onClick={() => setProvider(item)}>
            <ProviderLogo id={item.id} size={item.id === 'naver' ? 38 : 18} />
            {item.name}로 {action}
          </button>)}
        </div>
        <p className="account-footer">{signup ? '이미 계정이 있나요?' : '처음 이용하시나요?'} <button type="button" className="account-switch" onClick={() => onAuth(signup ? 'login' : 'signup')}>{signup ? '로그인' : '회원가입'}</button></p>
      </>}
    </Dialog>
  );
}
