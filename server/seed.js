// Carga los datos de ejemplo de data/*.json en MongoDB: npm run seed
// OJO: borra lo que haya en las 4 colecciones antes de insertar.
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Usuario = require('./models/Usuario');
const Estado = require('./models/Estado');
const Proyecto = require('./models/Proyecto');
const Tarea = require('./models/Tarea');

const datos = (nombre) => require(`./data/${nombre}.json`);

// Los JSON traen ids inventados; su último dígito es la posición (1, 2, 3...)
// del documento al que apuntan. Aquí se cambian por el _id real.
const real = (docs) => (id) => id ? docs[parseInt(String(id).slice(-1), 16) - 1]?._id : undefined;

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Usuario, Estado, Proyecto, Tarea].map((M) => M.deleteMany({})));

  const usuarios = await Usuario.insertMany(await Promise.all(
    datos('usuarios').map(async ({ password, ...u }) => ({ ...u, passwordHash: await bcrypt.hash(password, 10) }))
  ));
  const estados = await Estado.insertMany(datos('estados'));

  const usuario = real(usuarios);
  const proyectos = await Proyecto.insertMany(datos('proyectos').map((p) => ({
    ...p, duenoId: usuario(p.duenoId), miembros: p.miembros.map(usuario),
  })));

  const proyecto = real(proyectos), estado = real(estados);
  const tareas = await Tarea.insertMany(datos('tareas').map((t) => ({
    ...t, proyectoId: proyecto(t.proyectoId), estadoId: estado(t.estadoId), asignadoA: usuario(t.asignadoA),
  })));

  console.log(`Listo: ${usuarios.length} usuarios, ${estados.length} estados, ${proyectos.length} proyectos, ${tareas.length} tareas`);
  await mongoose.disconnect();
})().catch((err) => { console.error('Error al cargar datos:', err.message); process.exit(1); });
