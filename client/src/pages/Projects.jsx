import { useState } from 'react';
import { motion } from 'motion/react';
import { useStore, fmtShort } from '../store.jsx';
import { Icon, Count, Crumbs, DatePicker, Modal, go, spring, soft } from '../ui.jsx';

export default function Projects() {
  const { proyectos, tasks, estados, elegir } = useStore();
  const finales = new Set(estados.filter((e) => e.final).map((e) => e.id));
  return (
    <div className="stack-page">
      <Crumbs a="Espacio de trabajo" b="Proyectos" />
      <header className="page-head">
        <div className="row gap12 baseline">
          <h1>Proyectos</h1>
          <span className="mono muted count-tag"><Count value={proyectos.length} /></span>
        </div>
        <motion.a href="#/proyectos/nuevo" className="btn primary" whileTap={{ scale: 0.97 }}><Icon.plus size={16} />Nuevo proyecto</motion.a>
      </header>

      <div className="projects fit">
        {proyectos.map((p, i) => {
          const own = tasks.filter((t) => t.proyecto === p.code);
          const total = own.length || p.total;
          const hechas = own.length ? own.filter((t) => finales.has(t.estado)).length : p.hechas;
          const pct = total ? Math.round((hechas / total) * 100) : 0;
          return (
            <motion.article key={p.code} className="proj" layout
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.05 * i }}
              whileHover={{ y: -3 }}>
              <div className="row between mono sm muted proj-top"><span>{p.code}</span><span>Entrega {fmtShort(p.entrega)}</span></div>
              <div className="proj-copy">
                <h2>{p.nombre}</h2>
                <p className="muted">{p.desc}</p>
              </div>
              <div className="proj-progress">
                <div className="row between baseline">
                  <span className="mono big"><Count value={pct} pad={1} suffix="%" /></span>
                  <span className="muted sm proj-count">{hechas} de {total} tareas</span>
                </div>
                <div className="blocks" role="img" aria-label={`${hechas} de ${total} tareas hechas`}>
                  {Array.from({ length: total }, (_, k) => (
                    <motion.span key={k} initial={{ scaleY: 0.3, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
                      transition={{ ...spring, delay: 0.15 + 0.05 * i + 0.025 * k }} style={{ background: k < hechas ? '#c6f36b' : '#252e2a' }} />
                  ))}
                </div>
              </div>
              <div className="row between proj-foot">
                <div className="avatars">
                  {p.miembros.map((m) => <span key={m} className="av sm">{m}</span>)}
                  <span className="m-only mono muted sm proj-due">{fmtShort(p.entrega)}</span>
                </div>
                <a href="#/tablero" className="link-arrow" onClick={() => elegir(p._id)}>Abrir tablero <Icon.arrow size={14} /></a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

export function NewProject() {
  const { users, update, proyectos, estados, yo } = useStore();
  const [sel, setSel] = useState({ [yo?.ini]: true });
  const [f, setF] = useState({ nombre: '', desc: '', entrega: '2027-01-15' });
  const close = () => go('/proyectos');
  const count = Object.values(sel).filter(Boolean).length;
  const [enviado, setEnviado] = useState(false); // el modal sigue vivo durante su animación de salida
  const save = (ev) => {
    ev.preventDefault();
    if (enviado) return;
    setEnviado(true);
    const code = 'P-' + String(proyectos.length + 1).padStart(2, '0');
    update('proyectos', (l) => [...l, { code, nombre: f.nombre, desc: f.desc, entrega: f.entrega, hechas: 0, total: 0, miembros: Object.keys(sel).filter((k) => sel[k]) }]);
    close();
  };
  return (
    <Modal onClose={close} label="Nuevo proyecto">
      <form className="sheet-form" onSubmit={save}>
        <div className="row between gap16">
          <span className="mono muted sm">Proyectos <span className="faint">/</span> Nuevo</span>
          <a href="#/proyectos" className="icon-btn" aria-label="Cerrar y volver a proyectos"><Icon.close size={16} /></a>
        </div>
        <div className="field tight">
          <label htmlFor="nombre">Nombre del proyecto</label>
          <input id="nombre" className="title-input" required autoFocus placeholder="Ej. App de inventario" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
        </div>
        <div className="field grow-field">
          <label htmlFor="desc">Descripción</label>
          <textarea id="desc" className="input sunk" placeholder="¿Qué van a entregar?" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="fecha">Entrega</label>
          <DatePicker id="fecha" className="sunk" value={f.entrega} onChange={(v) => setF({ ...f, entrega: v })} />
        </div>
        <div className="field">
          <span className="lbl" id="lbl-int">Integrantes</span>
          <div role="group" aria-labelledby="lbl-int" className="people">
            {users.map((u) => {
              const on = !!sel[u.ini];
              return (
                <motion.button key={u.ini} type="button" aria-pressed={on} className={'person' + (on ? ' on' : '')}
                  onClick={() => setSel({ ...sel, [u.ini]: !on })} whileTap={{ scale: 0.95 }} layout transition={spring}>
                  <span className="av xs">{u.ini}</span>{u.name.split(' ')[0] === 'Integrante' ? u.name : u.name.split(' ')[0]}
                  {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} className="accent row"><Icon.check size={14} /></motion.span>}
                </motion.button>
              );
            })}
          </div>
        </div>
        <div className="field">
          <span className="lbl">Columnas</span>
          <div className="cols-preview">
            <div className="row wrap gap6">
              {estados.map((e) => <span key={e.id} className="chip-st"><span style={{ background: e.color }} />{e.name}</span>)}
            </div>
            <span className="muted sm">Se crean con el proyecto. Puedes cambiarlas en <a href="#/estados" className="accent">Estados</a>.</span>
          </div>
        </div>
        <div className="row between gap12 sheet-foot">
          <span className="mono muted sm"><Count value={count} /> integrantes</span>
          <div className="row gap10">
            <a href="#/proyectos" className="btn ghost">Cancelar</a>
            <motion.button type="submit" className="btn primary" whileTap={{ scale: 0.97 }}>Crear proyecto</motion.button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
