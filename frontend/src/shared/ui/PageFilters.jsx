import { useLayoutEffect, useRef, useState } from 'react';
import { Dialog } from './Dialog';
import { Icon } from './Icon';
import './page-filters.css';

const panelWidth = 174;
const panelGap = 20;
const viewportInset = 24;

export function useFilterDraft(initial) {
  const [draft, setDraft] = useState(initial);
  const [applied, setApplied] = useState(initial);
  return {
    draft,
    applied,
    edit: (values) => setDraft((current) => ({ ...current, ...values })),
    apply: () => setApplied(draft),
    reset: () => { setDraft(initial); setApplied(initial); },
  };
}

export function PageFilters({ label = '검색 및 필터', controls, onApply, onReset, children }) {
  const layoutRef = useRef(null);
  const [panel, setPanel] = useState({ width: 0, offset: 0 });
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  function submit(event) {
    event.preventDefault();
    onApply();
    setOpen(false);
  }

  const fields = <form className="page-filter-form" onSubmit={submit}>
    {controls}
    <div className="filter-actions">
      <button type="button" className="button button-outline" onClick={() => { onReset(); setOpen(false); }}>초기화</button>
      <button type="submit" className="button button-dark">검색</button>
    </div>
  </form>;

  useLayoutEffect(() => {
    const layout = layoutRef.current;
    const container = layout.closest('.container') ?? layout;
    const viewport = document.documentElement;

    function fitPanel() {
      const layoutEnd = layout.getBoundingClientRect().right;
      const containerEnd = Math.max(container.getBoundingClientRect().right, layoutEnd);
      const available = Math.floor(viewport.clientWidth - containerEnd - panelGap - viewportInset);
      const width = available >= panelWidth ? panelWidth : 0;
      const offset = width ? containerEnd - layoutEnd + panelGap : 0;
      setPanel((current) => current.width === width && current.offset === offset ? current : { width, offset });
      if (width) setOpen(false);
    }

    fitPanel();
    const resize = new ResizeObserver(fitPanel);
    for (const element of new Set([layout, container, viewport])) resize.observe(element);
    return () => resize.disconnect();
  }, []);

  return (
    <div className="page-filter-layout" ref={layoutRef}>
      {panel.width ? (
        <aside className="filter-sidebar" aria-label={label} style={{ width: panel.width, marginInlineStart: panel.offset }}>
          <div className="filter-sidebar-heading">
            <h3>{label}</h3>
            <button className="button button-outline" type="button" aria-expanded={!collapsed}
              aria-label={collapsed ? '필터 확대' : '필터 최소화'} onClick={() => setCollapsed(!collapsed)}>{collapsed ? '+' : '−'}</button>
          </div>
          {!collapsed && fields}
        </aside>
      ) : <>
        <button type="button" className="button button-outline filter-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <Icon name="sliders" size={17} />{label}
        </button>
        {open && <Dialog title={label} className="filter-drawer" onClose={() => setOpen(false)}>
          {fields}
        </Dialog>}
      </>}
      <div className="page-filter-results">{children}</div>
    </div>
  );
}
