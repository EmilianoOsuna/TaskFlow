import { useState } from 'react';
import { motion } from 'motion/react';
import { Segmented, soft } from '../ui.jsx';

const COLS = [
  { nombre: 'usuarios', nota: 'Quién entra a la app y a qué proyectos pertenece.', campos: [
    ['_id', 'ObjectId'], ['nombre', 'String'], ['email', 'String · único'], ['passwordHash', 'String'], ['rol', '"admin" | "miembro"'], ['creadoEn', 'Date'],
  ] },
  { nombre: 'proyectos', nota: 'Cada proyecto es un tablero con sus integrantes.', campos: [
    ['_id', 'ObjectId'], ['nombre', 'String'], ['descripcion', 'String'], ['duenoId', 'ObjectId', 'usuarios'], ['miembros', '[ObjectId]', 'usuarios'], ['fechaEntrega', 'Date'], ['creadoEn', 'Date'],
  ] },
  { nombre: 'estados', nota: 'Las columnas del Kanban, en orden.', campos: [
    ['_id', 'ObjectId'], ['nombre', 'String'], ['orden', 'Number'], ['color', 'String'], ['esFinal', 'Boolean'],
  ] },
  { nombre: 'tareas', nota: 'Las tarjetas del tablero.', campos: [
    ['_id', 'ObjectId'], ['titulo', 'String'], ['descripcion', 'String'], ['proyectoId', 'ObjectId', 'proyectos'], ['estadoId', 'ObjectId', 'estados'], ['asignadoA', 'ObjectId', 'usuarios'], ['prioridad', '"alta" | "media" | "baja"'], ['fechaLimite', 'Date'], ['orden', 'Number'], ['actualizadoEn', 'Date'],
  ] },
];

const NOTES = [
  ['Referencias, no documentos embebidos', 'Una tarea cambia de estado seguido y se consulta sola. Embebida dentro del proyecto haría crecer un documento sin límite.'],
  ['Índices', <>tareas {'{ proyectoId: 1, estadoId: 1, orden: 1 }'}<br />usuarios {'{ email: 1 }'} único</>, true],
  ['Mover una tarea en el tablero', 'updateOne({ _id }, { $set: { estadoId, orden, actualizadoEn } })', true],
];

export default function Model() {
  // al pasar sobre una referencia se ilumina la colección destino
  const [hot, setHot] = useState(null);
  // en móvil se ve una colección a la vez
  const [tab, setTab] = useState('tareas');
  return (
    <div className="stack-page">
      <header className="page-head">
        <div className="head-copy">
          <span className="crumbs">taskflow <span className="faint">/</span> mongodb</span>
          <h1>Modelo de datos</h1>
        </div>
        <p className="muted head-aside">Cuatro colecciones. Cada tarea apunta a su proyecto, su estado y su responsable con un ObjectId.</p>
      </header>

      <Segmented id="coll" className="model-tabs fill" label="Colección" value={tab} onChange={setTab}
        items={COLS.map((c) => ({ id: c.nombre, label: c.nombre }))} />

      <div className="model fit">
        {COLS.map((c, i) => (
          <motion.section key={c.nombre} className={'coll' + (hot === c.nombre ? ' hot' : '') + (tab === c.nombre ? ' on' : '')}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.06 * i }}>
            <div className="coll-head">
              <div className="row between baseline"><h2>{c.nombre}</h2><span className="mono muted xs">{c.campos.length} campos</span></div>
              <p className="muted sm">{c.nota}</p>
            </div>
            <div className="fields">
              {c.campos.map(([k, t, ref]) => (
                <div key={k} className="fld" onMouseEnter={() => ref && setHot(ref)} onMouseLeave={() => setHot(null)}>
                  <span className="mono">{k}</span>
                  <span className="mono muted ellipsis">{t}</span>
                  {ref && <button type="button" className="ref mono" onClick={() => setTab(ref)}>→ {ref}</button>}
                </div>
              ))}
            </div>
          </motion.section>
        ))}
      </div>

      <div className="model-notes">
        {NOTES.map(([h, p, mono], i) => (
          <motion.div key={h} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.3 + 0.06 * i }}>
            <span className="mono accent sm">{String(i + 1).padStart(2, '0')}</span>
            <h3>{h}</h3>
            <p className={'muted sm' + (mono ? ' mono' : '')}>{p}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
