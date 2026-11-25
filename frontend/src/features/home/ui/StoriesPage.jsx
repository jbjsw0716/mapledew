import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { BoardArchive } from '../../../shared/ui/BoardArchive';

export function StoriesPage({ article, posts, isAdmin }) {
  function updateAddress(post) {
    window.history.replaceState(window.history.state, '', post ? `/stories/${post.id}` : '/stories');
    document.title = `${post?.title ?? 'MapleDew 이야기'} · MapleDew`;
  }

  return (
    <section className="service-info stories-page container">
      <OfficialBanner className="service-info-heading" title="메이플듀 소식 모아보기"
        eyebrow="MapleDew 이야기" art="stories" icon="megaphone"
        description="새로워진 기능, 미니홈피를 꾸미는 방법, 일상을 나누는 이야기를 만나보세요." />
      <BoardArchive title="메이플듀 소식" posts={posts} initialPost={article} onPostChange={updateAddress} searchable operations={isAdmin ? 'stories' : undefined} />
    </section>
  );
}
