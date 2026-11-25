import { MiniHomePreview } from '../../minihome/ui/MiniHomePreview';
import { Icon } from '../../../shared/ui/Icon';
import { MapleMark } from '../../../shared/ui/Brand';
import { Sticker } from '../../../shared/ui/Sticker';

// 서비스 소개와 실제로 눌러 볼 수 있는 미니홈피 예시를 배치한다.
export function Hero({ home, isMember, onStartHome, onInstall, onTour, onBrowse }) {
  return (
    <section id="service-intro" className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="hero-photo" aria-hidden="true"><img src="/media/home-cover-sky.webp" alt="" width="108" height="72" /></span>
          <MapleMark className="hero-seal" size={50} />
          <h1 id="hero-title"><small>그 시절의 따뜻함을 다시, <Sticker name="heart" size={25} /></small>소셜 미니홈피, <span>메이플듀</span></h1>
          <p className="hero-description">
            <span>추억의 감성을 현대적으로 다시 담은,</span>
            <span>새로운 소셜 미니홈피 서비스 메이플듀!</span>
            <span>나만의 미니홈피를 꾸미고, 친구들의 홈피를 방문하고,</span>
            <span>방명록에 마음을 남기며 일상의 순간들을 함께 나눠보세요.</span>
          </p>
          <div className="hero-actions">
            <button className="button button-dark" type="button" onClick={onStartHome}>
              <span>{isMember ? '내 미니홈피 열기' : '시작하기'}</span><Icon name="right" size={18} />
            </button>
            <button className="button button-outline" type="button" onClick={onBrowse}><span>미니홈피 구경하기</span><Icon name="right" size={18} /></button>
          </div>
          <button className="hero-install-link" type="button" onClick={onInstall}>미니홈피 앱 설치</button>
        </div>
        <MiniHomePreview home={home} onTour={onTour} />
      </div>
    </section>
  );
}
