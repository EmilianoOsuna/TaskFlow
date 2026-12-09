import { createContext, useContext, useEffect, useState } from 'react';

// ponytail: localStorage como base de datos hasta conectar la API de Express/MongoDB.
const KEY = 'taskflow:v1';

const seed = {
  estados: [
    { id: 'st1', name: 'Por hacer', color: '#8f9b93', final: false },
    { id: 'st2', name: 'En progreso', color: '#ffd166', final: false },
    { id: 'st3', name: 'En revisión', color: '#7cc4ff', final: false },
    { id: 'st4', name: 'Hecho', color: '#c6f36b', final: true },
  ],
  tasks: [
    { code: 'TF-18', title: 'Diseñar pantalla de inicio de sesión', desc: '', prio: 'media', who: 'EO', due: '2026-12-12', estado: 'st1', proyecto: 'P-01', horas: 2 },
    { code: 'TF-21', title: 'Validar formulario de registro', desc: '', prio: 'baja', who: 'HM', due: '2026-12-15', estado: 'st1', proyecto: 'P-01', horas: 2 },
    { code: 'TF-22', title: 'Paginación en la lista de tareas', desc: '', prio: 'baja', who: 'JR', due: '2026-12-18', estado: 'st1', proyecto: 'P-01', horas: 3 },
    { code: 'TF-14', title: 'Endpoint para mover tareas entre estados', desc: 'PATCH /tareas/:id/estado. Recibe estadoId y orden, actualiza la tarea y devuelve el documento nuevo.', prio: 'alta', who: 'EO', due: '2026-12-10', estado: 'st2', proyecto: 'P-01', horas: 3 },
    { code: 'TF-16', title: 'Conectar la API de Express con MongoDB Atlas', desc: '', prio: 'alta', who: 'AL', due: '2026-12-11', estado: 'st2', proyecto: 'P-01', horas: 4 },
    { code: 'TF-11', title: 'Esquema de validación de la colección tareas', desc: '', prio: 'media', who: 'JR', due: '2026-12-09', estado: 'st3', proyecto: 'P-01', horas: 2 },
    { code: 'TF-07', title: 'Crear colecciones usuarios y proyectos', desc: '', prio: 'media', who: 'AL', due: '2026-12-03', estado: 'st4', proyecto: 'P-01', horas: 1 },
    { code: 'TF-09', title: 'Pruebas del CRUD de proyectos', desc: '', prio: 'baja', who: 'HM', due: '2026-12-05', estado: 'st4', proyecto: 'P-01', horas: 2 },
  ],
  proyectos: [
    { code: 'P-01', nombre: 'Proyecto final NoSQL', desc: 'CRUD de tareas con tablero Kanban sobre MongoDB.', entrega: '2026-12-19', hechas: 2, total: 8, miembros: ['EO', 'AL', 'JR', 'HM'] },
    { code: 'P-02', nombre: 'Portafolio personal', desc: 'Sitio con casos de estudio y formulario de contacto.', entrega: '2027-01-15', hechas: 5, total: 9, miembros: ['EO'] },
    { code: 'P-03', nombre: 'Servicio social', desc: 'Inventario del equipo de cómputo del laboratorio.', entrega: '2027-01-30', hechas: 1, total: 6, miembros: ['EO', 'JR'] },
    { code: 'P-04', nombre: 'Residencia profesional', desc: 'Propuesta y cronograma para entregar en enero.', entrega: '2027-01-08', hechas: 0, total: 4, miembros: ['EO', 'AL'] },
  ],
  users: [
    { ini: 'EO', name: 'Emiliano Osuna', email: 'emiliano@tepic.tecnm.mx', admin: true, proyectos: 4, alta: '01.12.26' },
    { ini: 'AL', name: 'Integrante 4', email: 'integrante4@tepic.tecnm.mx', admin: false, proyectos: 2, alta: '01.12.26' },
    { ini: 'JR', name: 'Integrante 3', email: 'integrante3@tepic.tecnm.mx', admin: false, proyectos: 3, alta: '02.12.26' },
    { ini: 'HM', name: 'Integrante 2', email: 'integrante2@tepic.tecnm.mx', admin: false, proyectos: 1, alta: '02.12.26' },
  ],
};

const Ctx = createContext(null);

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || seed; } catch { return seed; }
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)); }, [db]);
  // update('tasks', list => newList)
  const update = (key, fn) => setDb((d) => ({ ...d, [key]: fn(d[key]) }));
  return <Ctx.Provider value={{ ...db, update }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

export const PRIO = {
  alta: { n: 3, label: 'Alta', color: '#ff8a65' },
  media: { n: 2, label: 'Media', color: '#e8ede9' },
  baja: { n: 1, label: 'Baja', color: '#8f9b93' },
};

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const fmtDue = (iso) => { const [, m, d] = iso.split('-'); return `${d} ${MESES[+m - 1]}`; };
export const fmtShort = (iso) => { const [, m, d] = iso.split('-'); return `${d}.${m}`; };
export const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'NU';
