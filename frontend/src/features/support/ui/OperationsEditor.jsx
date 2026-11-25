import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { decorCatalog, decorCategories, isPremiumSkinProduct, rentalDays } from '../../shop/model/decorCatalog';
import { opsSections, saveOperations } from '../model/demoOperations';
import './operations.css';

const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const artChoices = [...new Map(decorCatalog.map((item) => [item.art, item.name]))];
const amount = (value) => Number(value) || undefined;

export function OperationsEditor({ section, record, onClose, onSaved }) {
  const product = section === 'products';
  const premiumSkin = product && isPremiumSkinProduct(record?.id);
  const settings = opsSections[section];
  const [state, setState] = useState(record?.state === 'active' ? 'active' : 'inactive');
  const [art, setArt] = useState(record?.art ?? artChoices[0][0]);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name) => String(form.get(name) ?? '').trim();
    const base = { ...record, id: record?.id ?? crypto.randomUUID(), state, category: field('category') };
    try {
      if (!base.category || !field('title')) throw new Error('이름과 분류를 입력해 주세요.');
      let next;
      if (product) {
        const maple = amount(field('maple'));
        const dew = amount(field('dew'));
        const rental = rentalDays.map((day) => amount(field(`rental-${day}`)));
        if (!maple || !field('type')) throw new Error('세부 종류와 단풍 가격을 입력해 주세요.');
        if (rental.some(Boolean) && (!dew || !rental.every(Boolean))) {
          throw new Error('대여를 제공하려면 이슬 영구 가격과 네 기간의 대여 가격을 입력해 주세요.');
        }
        next = { ...base, name: field('title'), type: field('type'), art,
          prices: { maple, ...(dew && { dew }), ...(rental.every(Boolean) && { rental }) },
          contents: field('contents').split('\n').map((value) => value.trim()).filter(Boolean) };
      } else {
        if (!field('summary') || !field('body')) throw new Error('요약과 본문을 입력해 주세요.');
        next = { ...base, title: field('title'), summary: field('summary'), body: field('body'), date: field('date') };
      }
      saveOperations(section, [next], record ? '수정' : '등록');
      onSaved?.(next);
      onClose();
    } catch (failure) {
      setError(failure.message || '저장할 수 없어요.');
    }
  }

  return <Dialog title={`${settings.subject} ${record ? '수정' : '등록'}`} onClose={onClose} className="operations-dialog" wide>
    <form className="board-form operations-form" onSubmit={submit}>
      <label>{product ? '상품명' : '제목'}<input name="title" required maxLength={120} defaultValue={record?.name ?? record?.title} /></label>
      <div className="operations-fields">
        {product ? <label>분류<select name="category" defaultValue={record?.category ?? decorCategories[0]} disabled={premiumSkin}>
          {decorCategories.map((category) => <option key={category}>{category}</option>)}
        </select>{premiumSkin && <input type="hidden" name="category" value={record.category} />}</label> : <label>글 분류<input name="category" required maxLength={24} defaultValue={record?.category} /></label>}
        <label>{product ? '판매 상태' : '게시 상태'}<select value={state} onChange={(event) => setState(event.target.value)}>
          <option value="inactive">{settings.inactive}</option>
          <option value="active">{settings.active}</option>
        </select></label>
      </div>
      {product ? <>
        <div className="operations-fields">
          <label>세부 종류<input name="type" required maxLength={24} defaultValue={record?.type} readOnly={premiumSkin} /></label>
          <label>상품 이미지<select value={art} onChange={(event) => setArt(event.target.value)}>
            {artChoices.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
        </div>
        <img className="operations-art" src={art} alt="선택한 상품 이미지 미리보기" width="84" height="84" />
        <div className="operations-fields">
          <label>단풍 영구 가격<input name="maple" type="number" min="1" max="1000000" required defaultValue={record?.prices.maple} /></label>
          {!premiumSkin && <label>이슬 영구 가격<input name="dew" type="number" min="1" max="1000000" defaultValue={record?.prices.dew} /></label>}
        </div>
        {!premiumSkin && <fieldset className="operations-rentals"><legend>이슬 대여 가격</legend>
          <div className="operations-fields">{rentalDays.map((day, index) => <label key={day}>{day}일
            <input name={`rental-${day}`} type="number" min="1" max="1000000" defaultValue={record?.prices.rental?.[index]} />
          </label>)}</div>
        </fieldset>}
        <label>세트 구성 (한 줄에 한 항목)<textarea name="contents" rows={2} maxLength={600} defaultValue={record?.contents?.join('\n')} /></label>
      </> : <>
        <label>등록일<input name="date" type="date" required defaultValue={record?.date ?? dayFormat.format(new Date())} /></label>
        <label>요약<input name="summary" required maxLength={240} defaultValue={record?.summary} /></label>
        <label>본문<textarea name="body" required maxLength={12000} rows={8} defaultValue={record?.body} /></label>
      </>}
      {error && <p role="alert" className="shop-error">{error}</p>}
      <div className="operations-actions">
        <button type="button" className="button button-outline" onClick={onClose}>취소</button>
        <button type="submit" className="button button-dark">저장</button>
      </div>
    </form>
  </Dialog>;
}

export function OperationsEditButton({ section, record, onSaved }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  return <>
    <button type="button" className="button button-outline" onClick={() => setOpen(true)}>{opsSections[section].subject} 수정</button>
    {message && <p className="board-note" role="status">{message}</p>}
    {open && <OperationsEditor section={section} record={record} onClose={() => setOpen(false)} onSaved={(updated) => {
      setMessage('수정 내용을 저장했어요.');
      onSaved?.(updated);
    }} />}
  </>;
}
