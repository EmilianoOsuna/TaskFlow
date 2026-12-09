import { useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useStore, PRIO, fmtDue, fmtShort } from '../store.jsx';
import { Icon, PrioBars, Count, Segmented, spring, soft } from "../ui.jsx";

const NAMES = { EO: 'Emiliano Osuna', HM: 'Integrante 2', JR: 'Integrante 3', AL: 'Integrante 4' };
const pie = (f) => (f * 18.85).toFixed(2) + ' 18.85';
const canDrag = () => matchMedia('(pointer: fine)').matches;

export default function Board() {
  const { estados, tasks, proyectos, update } = useStore();
  const [filtro, setFiltro] = useState('todas');
  const [q, setQ] = useState('');
  const [dragging, setDragging] = useState(null);
  const [over, setOver] = useState(null);
  const cols = useRef([]);
  const proyecto = proyectos[0];

  const query = q.toLowerCase();
  const visibles = tasks.filter((t) =>
    (filtro !== 'alta' || t.prio === 'alta') &&
    (filtro !== 'mias' || t.who === 'EO') &&
    (!query || t.title.toLowerCase().includes(query) || t.code.toLowerCase().includes(query)));

  const finales = new Set(estados.filter((e) => e.final).map((e) => e.id));
  const hechas = tasks.filter((t) => finales.has(t.estado)).length;
  const avance = tasks.length ? Math.round((hechas / tasks.length) * 100) : 0;

  const move = (code, estado) => update('tasks', (l) => {
    const t = l.find((x) => x.code === code);
    return [...l.filter((x) => x.code !== code), { ...t, estado }];
  });
  // columna bajo el puntero, por su rango horizontal
  const colAt = (x) => {
    const i = cols.current.findIndex((el) => { if (!el) return false; const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right; });
    return i >= 0 ? estados[i]?.id : null;
  };

  return (
    <div className="board-page">
      <div className="topbar">
        <span className="crumbs">Proyectos / <span>{proyecto.nombre}</span></span>
        <div className="row wrap gap10">
          <label className="search">
            <Icon.search size={16} />
            <input type="search" aria-label="Buscar tareas" placeholder="Buscar tarea o folio" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <motion.a href="#/tarea/nueva" className="btn primary" aria-label="Nueva tarea" whileTap={{ scale: 0.97 }}><Icon.plus size={16} /><span className="hide-sm">Nueva tarea</span></motion.a>
        </div>
      </div>

      <header className="page-head">
        <div className="head-copy">
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={soft}>{proyecto.nombre}</motion.h1>
          <p className="muted">Gestor de tareas tipo Kanban con CRUD completo sobre MongoDB.</p>
        </div>
        <dl className="stats">
          <div><dt>Tareas</dt><dd><Count value={tasks.length} /></dd></div>
          <div><dt>Avance</dt><dd className="accent"><Count value={avance} pad={1} suffix="%" /></dd></div>
          <div><dt>Entrega</dt><dd>{fmtShort(proyecto.entrega)}</dd></div>
        </dl>
      </header>

      <Segmented id="filtro" label="Filtrar tareas" value={filtro} onChange={setFiltro} items={[
        { id: 'todas', label: 'Todas' }, { id: 'mias', label: 'Asignadas a mí' }, { id: 'alta', label: 'Prioridad alta' },
      ]} />

      <LayoutGroup>
        <div className={'board' + (dragging ? ' dragging' : '')} style={{ '--n': estados.length }}>
          {estados.map((e, i) => {
            const list = visibles.filter((t) => t.estado === e.id);
            const all = tasks.filter((t) => t.estado === e.id).length;
            const last = i === estados.length - 1;
            const frac = estados.length > 1 ? i / (estados.length - 1) : 1;
            return (
              <section key={e.id} ref={(el) => (cols.current[i] = el)} className={'col' + (over === e.id && dragging ? ' over' : '')}
                style={{ '--c': e.color, zIndex: list.some((t) => t.code === dragging) ? 5 : 1 }}>
                <div className="col-head">
                  <div className="row gap10">
                    <span className="mono dim">{String(i + 1).padStart(2, '0')}</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}>
                      <circle cx="8" cy="8" r="6.5" fill="none" stroke={e.color} strokeWidth="1.5" strokeDasharray={i === 0 ? '2 2.1' : 'none'} />
                      <circle cx="8" cy="8" r="3" fill="none" stroke={e.color} strokeWidth="6" strokeDasharray={pie(i === 0 ? 0 : frac)} transform="rotate(-90 8 8)" />
                    </svg>
                    <h2>{e.name}</h2>
                    <motion.span key={list.length} className="pill-count" initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={spring}>{list.length}</motion.span>
                  </div>
                  <div className="track" aria-hidden="true">
                    <motion.div animate={{ width: (tasks.length ? (all / tasks.length) * 100 : 0) + '%' }} transition={soft} />
                  </div>
                </div>

                <div className="col-list">
                  <AnimatePresence initial={false}>
                    {list.length === 0 && (
                      <motion.p key="empty" className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {dragging ? 'Suelta aquí' : 'Aún no hay tareas en esta columna.'}
                      </motion.p>
                    )}
                  </AnimatePresence>
                  {list.map((t, k) => (
                    <Card key={t.code} t={t} i={k} e={e} last={last} next={estados[i + 1]}
                      onMove={() => move(t.code, estados[i + 1].id)}
                      onStart={() => setDragging(t.code)}
                      onDrag={(x) => setOver(colAt(x))}
                      onEnd={(x) => { const c = colAt(x); if (c && c !== t.estado) move(t.code, c); setDragging(null); setOver(null); }} />
                  ))}
                </div>
                <a href={'#/tarea/nueva?estado=' + e.id} className="add-task"><Icon.plus size={16} />Agregar tarea</a>
              </section>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}

function Card({ t, i, e, last, next, onMove, onStart, onDrag, onEnd }) {
  const p = PRIO[t.prio];
  const moved = useRef(false);
  return (
    <motion.article layout layoutId={t.code} className="card" style={{ '--edge': e.color + '2e' }}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.03 * i, layout: spring }}
      drag={canDrag()} dragSnapToOrigin dragMomentum={false} dragElastic={1}
      whileHover={{ y: -2 }} whileDrag={{ scale: 1.04, rotate: -2, zIndex: 50, cursor: 'grabbing', boxShadow: '0 24px 48px -12px rgba(0,0,0,.6), 0 0 0 1px ' + e.color + '66' }}
      onDragStart={() => { moved.current = true; onStart(); }}
      onDrag={(_, info) => onDrag(info.point.x - scrollX)}
      onDragEnd={(_, info) => { onEnd(info.point.x - scrollX); setTimeout(() => (moved.current = false)); }}>
      <div className="row between wrap gap8">
        <span className="mono muted sm">{t.code}</span>
        <span className="row gap6" title={'Prioridad ' + p.label.toLowerCase()}>
          <PrioBars prio={t.prio} />
          <span className="mono xs" style={{ color: p.color, letterSpacing: '0.04em' }}>{p.label.toUpperCase()}</span>
        </span>
      </div>
      <a href={'#/tarea/' + t.code} className={'card-title' + (last ? ' done' : '')} draggable={false}
        onClick={(ev) => moved.current && ev.preventDefault()}>{t.title}</a>
      <div className="row between gap8">
        <div className="row gap10">
          <span className="av sm" title={NAMES[t.who] || t.who}>{t.who}</span>
          <span className="row gap5 mono muted sm"><Icon.cal size={13} />{fmtDue(t.due)}</span>
        </div>
        {last ? (
          <motion.span className="row gap5 mono xs accent" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <Icon.check size={14} />HECHA
          </motion.span>
        ) : (
          <motion.button type="button" className="icon-btn move" onClick={onMove} onPointerDownCapture={(ev) => ev.stopPropagation()}
            aria-label={'Mover a ' + next.name} title={'Mover a ' + next.name} whileHover={{ x: 2 }} whileTap={{ scale: 0.9 }}>
            <Icon.arrow size={16} />
          </motion.button>
        )}
      </div>
    </motion.article>
  );
}
