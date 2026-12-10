import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { dialogo } from './ui.jsx';

// Los datos viven en MongoDB (API de Express en /api). Las páginas usan la misma forma de antes:
// update('tasks', lista => nuevaLista) actualiza la pantalla al instante y manda a la API
// los POST / PUT / PATCH / DELETE necesarios; después se recarga todo desde el servidor.

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

const RUTA = { tasks: 'tareas', estados: 'estados', proyectos: 'proyectos', users: 'usuarios' };
const idDe = (x) => x?._id ?? x ?? null;                     // la API a veces regresa el documento con populate
const dia = (d) => (d ? String(d).slice(0, 10) : '');        // Date → 'YYYY-MM-DD'
const folio = (pre, id) => `${pre}-${parseInt(id.slice(-4), 16)}`; // folio corto a partir del ObjectId
const alta = (d) => { const [y, m, dd] = dia(d).split('-'); return y ? `${dd}.${m}.${y.slice(2)}` : ''; };

// Documentos de la API → forma que usan las páginas
function desdeApi({ usuarios, estados, proyectos, tareas }) {
  const ini = {};
  const usadas = new Set();
  const users = usuarios.map((u) => {
    let i = initials(u.nombre);
    for (let n = 2; usadas.has(i); n++) i = i[0] + n; // iniciales repetidas: E2, E3...
    usadas.add(i);
    ini[u._id] = i;
    return {
      _id: u._id, ini: i, name: u.nombre, email: u.email, admin: u.rol === 'admin', alta: alta(u.createdAt),
      proyectos: proyectos.filter((p) => p.miembros.some((m) => idDe(m) === u._id)).length,
    };
  });
  const codigo = {};
  const ps = proyectos.map((p) => {
    codigo[p._id] = folio('P', p._id);
    return {
      _id: p._id, code: codigo[p._id], nombre: p.nombre, desc: p.descripcion || '', entrega: dia(p.fechaEntrega),
      miembros: p.miembros.map((m) => ini[idDe(m)]).filter(Boolean), duenoId: idDe(p.duenoId), hechas: 0, total: 0,
    };
  });
  return {
    users,
    proyectos: ps,
    estados: estados.map((e) => ({ _id: e._id, id: e._id, name: e.nombre, color: e.color || '#8f9b93', final: !!e.esFinal })),
    tasks: tareas.map((t) => ({
      _id: t._id, code: folio('TF', t._id), title: t.titulo, desc: t.descripcion || '', prio: t.prioridad,
      who: ini[idDe(t.asignadoA)] || '—', due: dia(t.fechaLimite), estado: idDe(t.estadoId),
      proyecto: codigo[idDe(t.proyectoId)], horas: t.horas ?? 0,
    })),
  };
}

// Forma de las páginas → cuerpo que espera la API
function aApi(key, x, i, db, yo) {
  const usuario = (ini) => db.users.find((u) => u.ini === ini)?._id ?? null;
  if (key === 'tasks') return {
    titulo: x.title, descripcion: x.desc, prioridad: x.prio, asignadoA: usuario(x.who), fechaLimite: x.due || null,
    estadoId: x.estado, proyectoId: db.proyectos.find((p) => p.code === x.proyecto)?._id, horas: +x.horas || 0,
  };
  if (key === 'estados') return { nombre: x.name, color: x.color, esFinal: !!x.final, orden: i };
  if (key === 'proyectos') return {
    nombre: x.nombre, descripcion: x.desc, fechaEntrega: x.entrega || null,
    miembros: x.miembros.map(usuario).filter(Boolean), duenoId: x.duenoId || yo?._id || usuario(x.miembros[0]),
  };
  // ponytail: quien da de alta un integrante no escribe contraseña; entra con esta y luego la cambia.
  return { nombre: x.name, email: x.email, rol: x.admin ? 'admin' : 'miembro', ...(x._id ? {} : { password: 'taskflow123' }) };
}

// Documentos nuevos que ya se mandaron con POST y aún esperan su _id (para no crearlos dos veces)
const enviados = new WeakSet();

// Compara la lista anterior con la nueva y manda a la API solo lo que cambió
async function sincronizar(key, antes, despues, db, yo) {
  const ruta = '/' + RUTA[key];
  const firma = (x, i) => JSON.stringify(key === 'estados' ? [x, i] : x); // en estados también cuenta el orden
  const previos = new Map(antes.map((x, i) => [x._id, [x, i]]));
  const vivos = new Set(despues.map((x) => x._id));
  const pedidos = antes.filter((x) => x._id && !vivos.has(x._id)).map((x) => api(`${ruta}/${x._id}`, { method: 'DELETE' }));
  despues.forEach((x, i) => {
    if (!x._id) {
      if (enviados.has(x)) return;
      enviados.add(x);
      return pedidos.push(api(ruta, { method: 'POST', body: aApi(key, x, i, db, yo) }));
    }
    const [prev, j] = previos.get(x._id) || [];
    if (!prev || firma(prev, j) === firma(x, i)) return;
    const { estado: e1, ...resto1 } = prev;
    const { estado: e2, ...resto2 } = x;
    if (key === 'tasks' && e1 !== e2 && JSON.stringify(resto1) === JSON.stringify(resto2)) {
      return pedidos.push(api(`${ruta}/${x._id}/mover`, { method: 'PATCH', body: { estadoId: e2 } }));
    }
    pedidos.push(api(`${ruta}/${x._id}`, { method: 'PUT', body: aApi(key, x, i, db, yo) }));
  });
  await Promise.all(pedidos);
}

const VACIO = { users: [], proyectos: [], estados: [], tasks: [] };
const YO = 'taskflow:yo';
const ACTUAL = 'taskflow:proyecto';
const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [db, setDb] = useState(null);
  const [error, setError] = useState(null);
  const [yo, setYo] = useState(() => { try { return JSON.parse(localStorage.getItem(YO)); } catch { return null; } });
  const [actual, setActual] = useState(() => localStorage.getItem(ACTUAL));
  const ref = useRef(VACIO);

  const recargar = async () => {
    const [usuarios, estados, proyectos, tareas] = await Promise.all(['usuarios', 'estados', 'proyectos', 'tareas'].map((r) => api('/' + r)));
    ref.current = desdeApi({ usuarios, estados, proyectos, tareas });
    setDb(ref.current);
    setError(null);
  };
  useEffect(() => { recargar().catch((e) => setError(e.message)); }, []);

  const update = (key, fn) => {
    const antes = ref.current[key];
    const despues = fn(antes);
    ref.current = { ...ref.current, [key]: despues };
    setDb(ref.current); // la pantalla cambia al instante; luego se confirma con el servidor
    sincronizar(key, antes, despues, ref.current, yo)
      .catch((e) => dialogo({ titulo: 'No se pudo guardar', texto: e.message, aceptar: 'Entendido', cancelar: false }))
      .then(recargar)
      .catch((e) => setError(e.message));
  };

  const entrar = (u) => { localStorage.setItem(YO, JSON.stringify(u)); setYo(u); };
  const login = async (email, password) => {
    entrar(await api('/usuarios/login', { method: 'POST', body: { email, password } }));
    await recargar(); // datos frescos (y reintento si la primera carga falló)
  };
  const registrar = async (nombre, email, password) => {
    await api('/usuarios', { method: 'POST', body: { nombre, email, password } });
    await login(email, password);
  };
  const salir = () => { localStorage.removeItem(YO); setYo(null); };
  const elegir = (id) => { localStorage.setItem(ACTUAL, id); setActual(id); };

  const datos = db || VACIO;
  const proyecto = datos.proyectos.find((p) => p._id === actual) || datos.proyectos[0];
  const yoUsuario = datos.users.find((u) => u._id === yo?._id);
  return (
    <Ctx.Provider value={{ ...datos, listo: !!db, error, update, yo: yoUsuario, sesion: !!yo, login, registrar, salir, proyecto, elegir }}>
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);

export const PRIO = {
  alta: { n: 3, label: 'Alta', color: '#ff8a65' },
  media: { n: 2, label: 'Media', color: '#e8ede9' },
  baja: { n: 1, label: 'Baja', color: '#8f9b93' },
};

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const fmtDue = (iso) => { if (!iso) return '—'; const [, m, d] = iso.split('-'); return `${d} ${MESES[+m - 1]}`; };
export const fmtShort = (iso) => { if (!iso) return '—'; const [, m, d] = iso.split('-'); return `${d}.${m}`; };
export const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'NU';
