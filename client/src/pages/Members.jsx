import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore, initials } from '../store.jsx';
import { Icon, Count, Crumbs, Select, dialogo, spring, soft } from '../ui.jsx';

export default function Members() {
  const { users, tasks, estados, update } = useStore();
  const [adding, setAdding] = useState(false);
  const [d, setD] = useState({ name: '', email: '', admin: false });
  const finales = new Set(estados.filter((e) => e.final).map((e) => e.id));
  const activas = (ini) => tasks.filter((t) => t.who === ini && !finales.has(t.estado)).length;

  const save = (ev) => {
    ev.preventDefault();
    const hoy = new Date();
    const alta = [hoy.getDate(), hoy.getMonth() + 1, hoy.getFullYear() % 100].map((n) => String(n).padStart(2, '0')).join('.');
    const u = { ini: initials(d.name), name: d.name.trim(), email: d.email.trim(), admin: d.admin };
    update('users', (l) => d.editing ? l.map((x) => (x.email === d.editing ? { ...x, ...u } : x)) : [...l, { ...u, proyectos: 0, alta }]);
    setD({ name: '', email: '', admin: false });
    setAdding(false);
  };
  const remove = async (u) => {
    const n = tasks.filter((t) => t.who === u.ini).length;
    const ok = await dialogo({ titulo: `¿Eliminar a ${u.name}?`, peligro: true, aceptar: 'Eliminar integrante',
      texto: n ? (n === 1 ? 'Su tarea quedará sin asignar.' : `Sus ${n} tareas quedarán sin asignar.`) : 'No tiene tareas asignadas.' });
    if (!ok) return;
    update('users', (l) => l.filter((x) => x.email !== u.email));
    update('tasks', (l) => l.map((t) => (t.who === u.ini ? { ...t, who: '—' } : t)));
  };

  return (
    <div className="stack-page">
      <Crumbs a="Espacio de trabajo" b="Integrantes" />
      <header className="page-head">
        <div className="row gap12 baseline">
          <h1>Integrantes</h1>
          <span className="mono muted count-tag"><Count value={users.length} /></span>
        </div>
        <motion.button type="button" className="btn primary" onClick={() => setAdding(true)} whileTap={{ scale: 0.97 }}><Icon.plus size={16} />Agregar integrante</motion.button>
      </header>

      <AnimatePresence>
        {adding && (
          <motion.form key="add" className="add-form" onSubmit={save}
            initial={{ opacity: 0, height: 0, marginBottom: -28 }} animate={{ opacity: 1, height: 'auto', marginBottom: 0 }} exit={{ opacity: 0, height: 0, marginBottom: -28 }} transition={soft}>
            <div className="add-inner">
              <div className="field grow"><label htmlFor="n-nombre">Nombre</label><input id="n-nombre" className="input sunk" required autoFocus value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Nombre completo" /></div>
              <div className="field grow"><label htmlFor="n-email">Correo</label><input id="n-email" type="email" className="input sunk" required value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} placeholder="correo@tepic.tecnm.mx" /></div>
              <div className="field"><label htmlFor="n-rol">Rol</label>
                <Select id="n-rol" className="sunk" style={{ minWidth: 170 }} value={d.admin ? 'a' : 'm'} onChange={(v) => setD({ ...d, admin: v === 'a' })}
                  options={[{ value: 'm', label: 'Miembro' }, { value: 'a', label: 'Administrador' }]} />
              </div>
              <div className="row gap10">
                <button type="button" className="btn ghost" onClick={() => { setAdding(false); setD({ name: '', email: '', admin: false }); }}>Cancelar</button>
                <motion.button type="submit" className="btn light" whileTap={{ scale: 0.97 }}>Guardar</motion.button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="table-box">
        <table className="members">
          <thead>
            <tr>
              <th scope="col">Integrante</th><th scope="col">Rol</th><th scope="col" className="opt">Proyectos</th>
              <th scope="col">Tareas activas</th><th scope="col" className="opt">Alta</th>
              <th scope="col"><span className="sr">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {users.map((u, i) => {
                const n = activas(u.ini);
                return (
                  <motion.tr key={u.email} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
                    transition={{ ...spring, delay: 0.03 * i }}>
                    <td>
                      <div className="row gap12">
                        <span className={'av' + (u.admin ? ' av-accent' : '')}>{u.ini}</span>
                        <div className="col-txt"><span>{u.name}</span><small className="mono muted ellipsis">{u.email}</small></div>
                      </div>
                    </td>
                    <td><span className={'role' + (u.admin ? ' admin' : '')}>{u.admin ? 'Administrador' : 'Miembro'}</span></td>
                    <td className="mono opt">{String(u.proyectos).padStart(2, '0')}</td>
                    <td>
                      <div className="row gap10">
                        <span className="mono">{n}<span className="m-only muted"> {n === 1 ? 'activa' : 'activas'}</span></span>
                        <div className="dots" aria-hidden="true">
                          {[0, 1, 2, 3].map((k) => <motion.span key={k} animate={{ backgroundColor: k < n ? '#ffd166' : '#252e2a' }} />)}
                        </div>
                      </div>
                    </td>
                    <td className="mono muted sm opt">{u.alta}</td>
                    <td>
                      <div className="row gap6 end">
                        <button type="button" className="icon-btn" onClick={() => { setD({ ...u, editing: u.email }); setAdding(true); }} aria-label={'Editar a ' + u.name} title="Editar"><Icon.edit size={16} /></button>
                        {!u.admin && (
                          <motion.button type="button" className="icon-btn warn" onClick={() => remove(u)} aria-label={'Eliminar a ' + u.name} title="Eliminar" whileTap={{ scale: 0.9 }}><Icon.trash size={16} /></motion.button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
      <p className="muted sm">Al eliminar a alguien, sus tareas quedan sin asignar; no se borran.</p>
    </div>
  );
}
