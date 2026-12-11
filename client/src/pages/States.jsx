import { useEffect, useState } from 'react';
import { AnimatePresence, Reorder, motion, useDragControls } from 'motion/react';
import { useStore } from '../store.jsx';
import { Icon, Crumbs, dialogo, spring, soft } from '../ui.jsx';

const EXTRA = ['#ff8a65', '#c9a7ff', '#6ee7c8'];

export default function States() {
  const { estados, tasks, update } = useStore();
  const set = (fn) => update('estados', fn);
  const n = (id) => tasks.filter((t) => t.estado === id).length;

  const add = () => set((l) => [...l, { id: 'st' + Date.now(), name: 'Nuevo estado', color: EXTRA[l.length % EXTRA.length], final: false }]);
  const swap = (a, b) => set((l) => { const c = l.slice(); [c[a], c[b]] = [c[b], c[a]]; return c; });
  const remove = async (s) => {
    if (n(s.id)) {
      dialogo({ titulo: `“${s.name}” todavía tiene tareas`, texto: `Mueve sus ${n(s.id)} tareas a otra columna antes de eliminarla.`, aceptar: 'Entendido', cancelar: false });
      return;
    }
    if (await dialogo({ titulo: `¿Eliminar “${s.name}”?`, texto: 'La columna desaparecerá del tablero.', aceptar: 'Eliminar estado', peligro: true }))
      set((l) => l.filter((x) => x.id !== s.id));
  };

  return (
    <div className="stack-page">
      <Crumbs a="Proyecto final NoSQL" b="Estados" />
      <header className="page-head">
        <div className="head-copy">
          <h1>Estados</h1>
          <p className="muted">Las columnas del tablero. El orden de esta lista es el orden del Kanban. Arrastra para reordenar.</p>
        </div>
        <motion.button type="button" className="btn primary" onClick={add} whileTap={{ scale: 0.97 }}><Icon.plus size={16} />Agregar estado</motion.button>
      </header>

      <div className="states fit">
        <div className="states-list">
          <Reorder.Group axis="y" values={estados} onReorder={(v) => set(() => v)} className="st-list">
            <AnimatePresence initial={false}>
              {estados.map((s, i) => (
                <Row key={s.id} s={s} i={i} total={estados.length} tareas={n(s.id)}
                  onRename={(v) => set((l) => l.map((x) => (x.id === s.id ? { ...x, name: v } : x)))}
                  onFinal={() => set((l) => l.map((x) => (x.id === s.id ? { ...x, final: !x.final } : x)))}
                  onUp={() => swap(i, i - 1)} onDown={() => swap(i, i + 1)} onRemove={() => remove(s)} />
              ))}
            </AnimatePresence>
          </Reorder.Group>
          <p className="st-note">Para eliminar un estado con tareas, primero muévelas a otra columna.</p>
        </div>

        <section aria-label="Vista previa del tablero" className="preview">
          <span className="mono muted sm">Vista previa</span>
          <div className="preview-row">
            {estados.map((s) => (
              <motion.div key={s.id} layout transition={spring} className="pv-col" style={{ '--c': s.color }}>
                <span className="pv-bar" />
                <span className="ellipsis xs">{s.name}</span>
                <AnimatePresence initial={false}>
                  {Array.from({ length: Math.min(n(s.id), 3) }, (_, k) => (
                    <motion.span key={k} className="pv-card" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} />
                  ))}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Row({ s, i, total, tareas, onRename, onFinal, onUp, onDown, onRemove }) {
  const controls = useDragControls();
  const num = String(i + 1).padStart(2, '0');
  // El nombre se edita en local y se guarda al salir del campo o con Enter (antes mandaba un PUT por tecla
  // y, al borrar el texto, la API rechazaba el nombre vacío)
  const [nombre, setNombre] = useState(s.name);
  useEffect(() => setNombre(s.name), [s.name]);
  const guardar = () => {
    const v = nombre.trim();
    if (!v) setNombre(s.name);          // vacío: regresa al nombre anterior
    else if (v !== s.name) onRename(v);
  };
  return (
    <Reorder.Item value={s} dragListener={false} dragControls={controls} className="st-row"
      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={soft}
      whileDrag={{ zIndex: 5, backgroundColor: '#1b2320' }}>
      <div className="st-inner">
        <button type="button" className="grip" aria-label={'Arrastrar ' + s.name} onPointerDown={(e) => controls.start(e)}><Icon.grip size={16} /></button>
        <span className="mono dim sm">{num}</span>
        <span className="st-swatch" style={{ background: s.color + '26', borderColor: s.color }} aria-hidden="true" />
        <div className="st-name">
          <label htmlFor={s.id} className="sr">Nombre del estado {num}</label>
          <input id={s.id} value={nombre} onChange={(e) => setNombre(e.target.value)} onBlur={guardar}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { setNombre(s.name); setTimeout(() => e.target.blur()); } }} />
          <span className="mono muted xs">{tareas} tareas</span>
        </div>
        <button type="button" role="switch" aria-checked={s.final} onClick={onFinal} className="switch">
          <span className={'track-sw' + (s.final ? ' on' : '')} aria-hidden="true"><motion.span layout transition={spring} /></span>
          <span className="sw-label">Cuenta como hecha</span>
        </button>
        <div className="row gap6">
          <button type="button" className="icon-btn" onClick={onUp} disabled={i === 0} aria-label={'Subir ' + s.name}><Icon.up size={16} /></button>
          <button type="button" className="icon-btn" onClick={onDown} disabled={i === total - 1} aria-label={'Bajar ' + s.name}><Icon.down size={16} /></button>
          <button type="button" className="icon-btn warn" onClick={onRemove} aria-label={'Eliminar ' + s.name}><Icon.trash size={16} /></button>
        </div>
      </div>
    </Reorder.Item>
  );
}
