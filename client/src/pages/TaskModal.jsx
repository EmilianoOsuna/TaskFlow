import { useState } from 'react';
import { motion } from 'motion/react';
import { useStore, PRIO } from '../store.jsx';
import { DatePicker, Icon, Modal, PrioBars, Segmented, Select, Stepper, dialogo, go, toIso } from '../ui.jsx';

export default function TaskModal({ code, estadoInicial }) {
  const { tasks, estados, proyectos, proyecto: actual, users, yo, update } = useStore();
  const existing = tasks.find((t) => t.code === code);
  const nextNum = Math.max(0, ...tasks.map((t) => +t.code.split('-')[1] || 0)) + 1;
  const [f, setF] = useState(existing || {
    code: 'TF-' + String(nextNum).padStart(2, '0'), title: '', desc: '', prio: 'media', who: yo?.ini || '—',
    due: toIso(new Date()), estado: estadoInicial || estados[0].id, proyecto: actual?.code, horas: 1,
  });
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  const close = () => go('/tablero');

  const [enviado, setEnviado] = useState(false); // el modal sigue vivo durante su animación de salida
  const save = (ev) => {
    ev.preventDefault();
    if (enviado) return;
    setEnviado(true);
    update('tasks', (l) => existing ? l.map((t) => (t.code === code ? { ...f, horas: +f.horas } : t)) : [...l, { ...f, horas: +f.horas }]);
    close();
  };
  const remove = async () => {
    const ok = await dialogo({ titulo: '¿Eliminar esta tarea?', peligro: true, aceptar: 'Eliminar tarea',
      texto: `“${existing.title}” se borrará del tablero. Esta acción no se puede deshacer.` });
    if (ok) { update('tasks', (l) => l.filter((t) => t.code !== code)); close(); }
  };
  const proyecto = proyectos.find((p) => p.code === f.proyecto);

  return (
    <Modal onClose={close} label={existing ? 'Editar tarea' : 'Nueva tarea'}>
      <form className="sheet-form" onSubmit={save}>
        <div className="row between gap16">
          <span className="mono muted sm">{f.code} <span className="faint">/</span> {proyecto?.nombre}</span>
          <a href="#/tablero" className="icon-btn" aria-label="Cerrar y volver al tablero"><Icon.close size={16} /></a>
        </div>

        <div className="field tight">
          <label htmlFor="titulo">Título</label>
          <input id="titulo" className="title-input" required autoFocus={!existing} value={f.title} onChange={set('title')} placeholder="¿Qué hay que hacer?" />
        </div>

        <div className="field grow-field">
          <label htmlFor="desc">Descripción</label>
          <textarea id="desc" className="input sunk" value={f.desc} onChange={set('desc')} placeholder="Detalles, criterios de aceptación…" />
        </div>

        <div className="field">
          <span className="lbl" id="lbl-estado">Estado</span>
          <Segmented id="estado" className="sunk-seg fill" label="Estado" value={f.estado} onChange={set('estado')}
            items={estados.map((e) => ({ id: e.id, label: e.name, color: e.color }))} />
        </div>

        <div className="field">
          <span className="lbl">Prioridad</span>
          <Segmented id="prio" className="sunk-seg fill" label="Prioridad" value={f.prio} onChange={set('prio')}
            items={Object.entries(PRIO).map(([id, p]) => ({ id, label: p.label, icon: <PrioBars prio={id} /> }))} />
        </div>

        <div className="grid2">
          <div className="field">
            <label htmlFor="proyecto">Proyecto</label>
            <Select id="proyecto" className="sunk" value={f.proyecto} onChange={set('proyecto')}
              options={proyectos.map((p, i) => ({ value: p.code, label: p.nombre, icon: <span className="sq" style={{ background: i === 0 ? '#c6f36b' : '#34403a' }} /> }))} />
          </div>
          <div className="field">
            <label htmlFor="asignado">Asignada a</label>
            <Select id="asignado" className="sunk" value={f.who} onChange={set('who')}
              options={users.map((u) => ({ value: u.ini, label: u.name, icon: <span className={'av xs' + (u.admin ? ' av-accent' : '')}>{u.ini}</span> }))} />
          </div>
          <div className="field">
            <label htmlFor="fecha">Fecha límite</label>
            <DatePicker id="fecha" className="sunk" value={f.due} onChange={set('due')} />
          </div>
          <div className="field">
            <label htmlFor="horas">Estimación</label>
            <Stepper id="horas" value={f.horas} onChange={set('horas')} suffix="horas" />
          </div>
        </div>

        {existing && <p className="mono dim xs">_id {existing._id} · {f.code}</p>}

        <div className="row between gap12 sheet-foot">
          {existing ? (
            <motion.button type="button" className="btn danger" onClick={remove} whileTap={{ scale: 0.97 }}><Icon.trash size={16} />Eliminar</motion.button>
          ) : <span />}
          <div className="row gap10">
            <a href="#/tablero" className="btn ghost">Cancelar</a>
            <motion.button type="submit" className="btn primary" whileTap={{ scale: 0.97 }}>{existing ? 'Guardar cambios' : 'Crear tarea'}</motion.button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
