import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Icon } from '../../../shared/ui/Icon';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';

const offers = [
  { quantity: 50, amount: 1000 },
  { quantity: 150, amount: 3000 },
  { quantity: 500, amount: 10000 },
];
const number = new Intl.NumberFormat('ko-KR');

export function PaymentDialog({ isMember, onAuth, onClose }) {
  return <Dialog title="단풍 충전" icon="music" wide className="maple-payment-dialog" onClose={onClose}>
    <PaymentForm isMember={isMember} onAuth={() => { onClose(); onAuth(); }} />
  </Dialog>;
}

function PaymentForm({ isMember, onAuth }) {
  const [offerIndex, setOfferIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [result, setResult] = useState('');
  const offer = offers[offerIndex];
  const resultText = { approved: '승인 결과 화면을 확인했어요.', canceled: '결제 취소 화면을 확인했어요.', failed: '결제 실패 화면을 확인했어요.' };

  return (
    <>
      <div className="payment-layout">
        <section className="service-info-panel payment-offers" role="group" aria-labelledby="payment-offers-title">
          <h2 id="payment-offers-title">충전권 선택</h2>
          {offers.map(({ quantity, amount }, index) => <label key={quantity}>
            <input type="radio" name="offer" checked={offerIndex === index} onChange={() => { setOfferIndex(index); setResult(''); }} />
            <strong>단풍 {number.format(quantity)}개</strong><span>{number.format(amount)}원</span>
          </label>)}
        </section>
        <section className="service-info-panel payment-summary" aria-labelledby="payment-summary-title">
          <h2 id="payment-summary-title">주문 요약</h2>
          <dl className="decor-totals">
            <div><dt>충전 수량</dt><dd>{number.format(offer.quantity)}개</dd></div>
            <div><dt>예시 결제 금액</dt><dd>{number.format(offer.amount)}원</dd></div>
          </dl>
          <p className="board-note">토스페이먼츠 연동 전 화면이에요. 미리보기에서는 결제 요청이나 잔액 충전이 발생하지 않아요.</p>
          <button className="button button-dark" type="button" onClick={() => {
            if (!isMember) { onAuth(); return; }
            setResult('');
            setShowPreview(true);
          }}>{isMember ? '결제 미리보기' : '로그인하고 결제 미리보기'}</button>
          {result && <p className="shop-notice payment-result" role="status">{resultText[result]}<br />{result === 'approved'
            ? '실제 승인과 단풍 지급은 토스페이먼츠 연동 후 진행돼요.'
            : '선택한 충전권으로 미리보기를 다시 열 수 있어요.'}</p>}
        </section>
      </div>
      {showPreview && isMember && <section className="service-info-panel payment-outcome" aria-label="토스페이먼츠 결과 미리보기">
        <h3>토스페이먼츠 결과 미리보기</h3>
        <p className="dialog-message">단풍 {number.format(offer.quantity)}개 · 예시 결제 금액 {number.format(offer.amount)}원</p>
        <div className="store-actions">
          {[['approved', '승인 화면'], ['canceled', '취소 화면'], ['failed', '실패 화면']].map(([id, label]) =>
            <button key={id} type="button" className="button button-outline" onClick={() => { setResult(id); setShowPreview(false); }}>
              {label}<Icon name="right" size={14} />
            </button>
          )}
        </div>
      </section>}
    </>
  );
}

export function PaymentPage({ isMember, onAuth }) {
  return (
    <section className="service-info payment-page container" aria-labelledby="payment-title">
      <OfficialBanner id="payment-title" title="단풍 충전" art="maple" icon="maple" eyebrow="결제"
        description="시연용 충전권으로 주문서와 승인·취소·실패 결과 화면을 확인할 수 있어요." />
      <PaymentForm isMember={isMember} onAuth={onAuth} />
    </section>
  );
}
