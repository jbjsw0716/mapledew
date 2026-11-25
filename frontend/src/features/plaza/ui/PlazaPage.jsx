import { useState } from 'react';
import { BoardDialog, BoardNavigation } from '../../../shared/ui/BoardDialog';
import { Icon } from '../../../shared/ui/Icon';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { PageFilters, useFilterDraft } from '../../../shared/ui/PageFilters';
import { campaignFilters, getCampaigns } from '../model/campaignSamples';
import { EventDiscussion } from './EventDiscussion';
import './plaza-page.css';

// 예시 캠페인의 시작일과 종료일을 함께 표시한다.
function CampaignPeriod({ item }) {
  return <><time dateTime={item.start}>{item.start.replaceAll('-', '.')}</time> – <time dateTime={item.end}>{item.end.replaceAll('-', '.')}</time></>;
}

// 프로모션과 이벤트의 목록, 상태별 필터와 상세 모달을 제공한다.
export function PlazaPage({ type, title, role, onAuth }) {
  const filters = useFilterDraft({ status: 'all' });
  const filter = filters.applied.status;
  const isPromotion = type === 'plaza-promotions';
  const items = getCampaigns(type);
  const [selected, setSelected] = useState(() => {
    const campaign = new URLSearchParams(window.location.search).get('campaign');
    return items.find((item) => item.id === campaign) ?? null;
  });
  const visible = filter === 'all' ? items : items.filter((item) => item.status === filter);
  const selectedIndex = visible.findIndex((item) => item.id === selected?.id);

  return (
    <section className={`plaza-page container ${isPromotion ? 'plaza-promotions' : 'plaza-events'}`} aria-labelledby="plaza-title">
      <OfficialBanner className="plaza-heading" title={title} id="plaza-title" eyebrow="MapleDew 광장"
        art={isPromotion ? 'promotions' : 'events'} icon={isPromotion ? 'gift' : 'party'}
        description={isPromotion ? '첫 미니홈피를 열고 기록을 시작할 때 받을 수 있는 혜택을 확인해 보세요.' : '한정 스킨부터 친구 초대까지, 미니홈피에서 함께 즐길 이벤트를 만나보세요.'}>
        <nav aria-label="광장 메뉴">
          <a href="/plaza/promotions" aria-current={isPromotion ? 'page' : undefined}>프로모션</a>
          <a href="/plaza/events" aria-current={isPromotion ? undefined : 'page'}>이벤트</a>
        </nav>
      </OfficialBanner>
      <p className="plaza-caption">기간과 혜택은 화면 검토용 예시입니다.</p>
      <PageFilters label="진행 상태 필터" onApply={filters.apply} onReset={filters.reset} controls={<div className="plaza-filters" role="group" aria-label="진행 상태">
        {campaignFilters.map((item) => (
          <button key={item.id} type="button" aria-pressed={filters.draft.status === item.id} onClick={() => filters.edit({ status: item.id })}>
            {item.label} <span>{item.id === 'all' ? items.length : items.filter((campaign) => campaign.status === item.id).length}</span>
          </button>
        ))}
      </div>}>
      <p className="visually-hidden" role="status">{visible.length}개 항목</p>
      <ul className="plaza-cards">
        {visible.map((item) => (
          <li key={item.id}>
            <button type="button" className="plaza-card" onClick={() => setSelected(item)}>
              <span className="plaza-card-top">
                <span className={`plaza-status plaza-status-${item.status}`}>{campaignFilters.find((status) => status.id === item.status).label}</span>
                <span className="plaza-period"><CampaignPeriod item={item} /></span>
              </span>
              <strong>{item.title}</strong>
              <span>{item.instruction}</span>
              <span className="plaza-reward">{item.reward}<Icon name="diagonal" size={15} /></span>
            </button>
          </li>
        ))}
      </ul>
      </PageFilters>
      {selected && <BoardDialog label={`${title} 상세`} title={selected.title} postId={selected.id} onClose={() => setSelected(null)}
        badge={<span className={`plaza-status plaza-status-${selected.status}`}>{campaignFilters.find((item) => item.id === selected.status).label}</span>}
        meta={[[ '진행 기간', <CampaignPeriod item={selected} /> ], [ '참여 대상', selected.audience ]]}
        footer={<>
          <BoardNavigation items={visible} index={selectedIndex} onSelect={setSelected} onClose={() => setSelected(null)} />
          {!isPromotion && <EventDiscussion key={selected.id} item={selected} role={role} onAuth={onAuth} />}
        </>}>
        <section><h4>참여 방법</h4><p>{selected.instruction}</p></section>
        <section className="board-callout"><h4>예시 혜택</h4><p>{selected.reward}</p></section>
      </BoardDialog>}
    </section>
  );
}
