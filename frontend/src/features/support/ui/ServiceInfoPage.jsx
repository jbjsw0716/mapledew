import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { BoardArchive } from '../../../shared/ui/BoardArchive';
import { InquiryContact } from './InquiryContact';
import { HelpFaq } from './HelpFaq';

// 공지, 자주 묻는 질문과 없는 페이지에 필요한 안내를 표시한다.
export function ServiceInfoPage({ type, title, posts, role, onAuth }) {
  return (
    <section className="service-info container" aria-labelledby="service-info-title">
      <OfficialBanner className="service-info-heading" title={title} id="service-info-title"
        description={type === 'notices' ? '서비스 이용에 필요한 변경 사항과 안내를 확인하세요.' :
          type === 'help' ? '서비스 이용 중 궁금한 내용을 자주 묻는 질문에서 찾아보세요.' : undefined}
        art={type} icon={{ notices: 'megaphone', help: 'support', missing: 'house' }[type]} />
      {type === 'notices' && <BoardArchive title="공지사항" posts={posts} searchable operations={role === 'admin' ? 'notices' : undefined} />}
      {type === 'help' && <>
        <HelpFaq />
        <InquiryContact role={role} onAuth={onAuth} />
      </>}
      {type === 'missing' && (
        <div className="service-info-panel">
          <p>주소를 확인하거나 서비스 메인에서 예시 미니홈피를 찾아보세요.</p>
          <a className="button button-accent" href="/">서비스 메인으로</a>
        </div>
      )}
    </section>
  );
}

