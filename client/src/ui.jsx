import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'motion/react';
import { createPortal } from 'react-dom';
import { PRIO, useStore } from './store.jsx';

/* ---------- router (hash) ---------- */
export function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1) || '/login');
  useEffect(() => {
    const on = () => setH(location.hash.slice(1) || '/login');
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return h;
}
export const go = (path) => { location.hash = path; };

/* ---------- motion presets ---------- */
export const spring = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 };
export const soft = { type: 'spring', stiffness: 220, damping: 28 };
export const rise = (i = 0) => ({
  initial: { opacity: 0, y: 14, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { ...soft, delay: 0.04 * i },
});

/* ---------- icons ---------- */
const I = ({ d, size = 18, w = 1.8, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d ? <path d={d} /> : children}
  </svg>
);
export const Icon = {
  board: (p) => <I {...p}><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M9 4v16M15 4v16" /></I>,
  folder: (p) => <I {...p} d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  users: (p) => <I {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2" /></I>,
  states: (p) => <I {...p}><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="11" rx="1.5" /><rect x="17" y="4" width="4" height="7" rx="1.5" /></I>,
  db: (p) => <I {...p}><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></I>,
  logout: (p) => <I {...p} d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4" />,
  plus: (p) => <I w={2.2} {...p} d="M12 5v14M5 12h14" />,
  search: (p) => <I w={2} {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></I>,
  arrow: (p) => <I w={2} {...p} d="M5 12h14M13 6l6 6-6 6" />,
  check: (p) => <I w={2.4} {...p} d="M5 12.5l4.5 4.5L19 7.5" />,
  cal: (p) => <I w={2} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></I>,
  close: (p) => <I w={2} {...p} d="M6 6l12 12M18 6L6 18" />,
  eye: (p) => <I {...p}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></I>,
  eyeOff: (p) => <I {...p}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.8M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></I>,
  trash: (p) => <I {...p} d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  edit: (p) => <I {...p} d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" />,
  up: (p) => <I w={2} {...p} d="M12 19V5M6 11l6-6 6 6" />,
  down: (p) => <I w={2} {...p} d="M12 5v14M6 13l6 6 6-6" />,
  chevron: (p) => <I w={2} {...p} d="M6 9l6 6 6-6" />,
  grip: (p) => <I w={2.4} {...p} d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />,
};

export const Logo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" className="logo-mark">
    <rect x="2" y="5" width="14" height="4" rx="2" fill="#c6f36b" />
    <rect x="7" y="12" width="14" height="4" rx="2" fill="#e8ede9" />
    <rect x="12" y="19" width="14" height="4" rx="2" fill="#5e6b64" />
  </svg>
);

export const PrioBars = ({ prio }) => {
  const p = PRIO[prio];
  return (
    <span className="bars" aria-hidden="true">
      {[0, 1, 2].map((k) => (
        <motion.span key={k} animate={{ backgroundColor: k < p.n ? p.color : '#34403a' }} style={{ height: 6 + k * 3 }} />
      ))}
    </span>
  );
};

/* número que cuenta hacia su valor */
export function Count({ value, pad = 2, suffix = '' }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const c = animate(prev.current, value, {
      duration: 0.8, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = String(Math.round(v)).padStart(pad, '0') + suffix; },
    });
    prev.current = value;
    return () => c.stop();
  }, [value, pad, suffix]);
  return <span ref={ref}>{String(value).padStart(pad, '0') + suffix}</span>;
}

/* control segmentado con píldora deslizante */
export function Segmented({ id, items, value, onChange, label, className = '' }) {
  return (
    <div role="group" aria-label={label} className={'seg ' + className}>
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button key={it.id} type="button" aria-pressed={on} onClick={() => onChange(it.id)} className={on ? 'on' : ''} style={on && it.color ? { color: it.color } : undefined}>
            {on && (
              <motion.span layoutId={'seg-' + id} className="seg-pill" transition={spring}
                style={it.color ? { background: it.color + '1f', boxShadow: `inset 0 0 0 1px ${it.color}59` } : undefined} />
            )}
            <span className="seg-label">{it.icon}{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- select propio (reemplaza al <select> nativo) ---------- */
export function Select({ id, value, onChange, options, className = '', style }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(null);
  const btn = useRef(null);
  const list = useRef(null);
  const cur = options.find((o) => o.value === value) || options[0];

  const show = () => {
    const r = btn.current.getBoundingClientRect();
    const h = Math.min(options.length * 40 + 10, 280);
    // sin espacio abajo: se abre hacia arriba (nunca genera scroll)
    const up = innerHeight - r.bottom < h + 12 && r.top > innerHeight - r.bottom;
    setPos({ left: r.left, minWidth: r.width, top: up ? undefined : r.bottom + 6, bottom: up ? innerHeight - r.top + 6 : undefined, up });
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (o) => { onChange(o.value); setOpen(false); btn.current.focus(); };

  useEffect(() => {
    if (!open) return;
    const outside = (e) => { if (!list.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false); };
    const off = (e) => { if (!list.current?.contains(e.target)) setOpen(false); };
    addEventListener('pointerdown', outside);
    addEventListener('resize', off);
    addEventListener('scroll', off, true);
    return () => { removeEventListener('pointerdown', outside); removeEventListener('resize', off); removeEventListener('scroll', off, true); };
  }, [open]);

  const onKey = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <>
      <button ref={btn} id={id} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id + '-list'}
        aria-activedescendant={open ? `${id}-o${active}` : undefined} style={style}
        className={'input select ' + className + (open ? ' open' : '')} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey}>
        <span className="menu-label">{cur?.icon}<span className="ellipsis">{cur?.label}</span></span>
        <motion.span className="chev" animate={{ rotate: open ? 180 : 0 }} transition={spring}><Icon.chevron size={16} /></motion.span>
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.ul ref={list} id={id + '-list'} role="listbox" className="menu"
              style={{ left: pos.left, minWidth: pos.minWidth, top: pos.top, bottom: pos.bottom, transformOrigin: pos.up ? 'bottom' : 'top' }}
              initial={{ opacity: 0, scale: 0.96, y: pos.up ? 6 : -6 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }} transition={spring}>
              {options.map((o, i) => (
                <li key={o.value} id={`${id}-o${i}`} role="option" aria-selected={o.value === value}
                  className={(i === active ? 'active ' : '') + (o.value === value ? 'sel' : '')}
                  onPointerEnter={() => setActive(i)} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
                  {i === active && <motion.span layoutId={id + '-hl'} className="menu-hl" transition={spring} />}
                  <span className="menu-label">{o.icon}<span className="ellipsis">{o.label}</span></span>
                  {o.value === value && <motion.span className="menu-check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring}><Icon.check size={14} /></motion.span>}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

/* ---------- modal ---------- */
export function Modal({ onClose, children, label }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <motion.div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <motion.div role="dialog" aria-modal="true" aria-label={label} className="sheet"
        initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={spring}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ---------- shell: sidebar / rail / barra inferior ---------- */
const NAV = [
  { to: '/tablero', label: 'Tablero', icon: Icon.board },
  { to: '/proyectos', label: 'Proyectos', icon: Icon.folder },
  { to: '/integrantes', label: 'Integrantes', icon: Icon.users },
  { to: '/estados', label: 'Estados', icon: Icon.states },
  { to: '/modelo', label: 'Modelo de datos', short: 'Modelo', icon: Icon.db },
];

export function Shell({ route, children }) {
  const { proyectos, tasks } = useStore();
  const base = '/' + route.split('/')[1];
  const active = base === '/tarea' ? '/tablero' : base;
  return (
    <div className="app">
      <aside className="side">
        <a href="#/tablero" className="brand"><Logo /><span>Taskflow</span></a>
        <nav aria-label="Principal" className="nav">
          {NAV.map(({ to, label, short, icon: Ic }) => {
            const on = active === to;
            return (
              <a key={to} href={'#' + to} aria-current={on ? 'page' : undefined} className={on ? 'on' : ''} title={label}>
                {on && <motion.span layoutId="nav-pill" className="nav-pill" transition={spring} />}
                <Ic />
                <span className="nav-label">{label}</span>
                <span className="nav-short">{short || label}</span>
              </a>
            );
          })}
        </nav>
        <div className="side-projects">
          <span className="eyebrow">PROYECTOS</span>
          {proyectos.slice(0, 4).map((p, i) => {
            const n = p.code === 'P-01' ? tasks.length : p.total;
            return (
              <a key={p.code} href={i === 0 ? '#/tablero' : '#/proyectos'} className={i === 0 ? 'cur' : ''}>
                <span className="sq" style={{ background: i === 0 ? '#c6f36b' : '#34403a' }} />
                <span className="grow ellipsis">{p.nombre}</span>
                <span className="mono">{String(n).padStart(2, '0')}</span>
              </a>
            );
          })}
        </div>
        <div className="me">
          <span className="av av-accent">EO</span>
          <div className="me-txt"><span>Emiliano Osuna</span><small>Administrador</small></div>
          <a href="#/login" className="icon-btn ghost" aria-label="Cerrar sesión" title="Cerrar sesión"><Icon.logout /></a>
        </div>
      </aside>
      <main className="main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={active} className="page"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export const Crumbs = ({ a, b }) => (
  <span className="crumbs">{a} / <span>{b}</span></span>
);
