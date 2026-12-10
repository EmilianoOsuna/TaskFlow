// Lógica de proyectos: listar (filtros), crear, crear en bulk, actualizar, eliminar.
const Proyecto = require('../models/Proyecto');
const Tarea = require('../models/Tarea');

const manejarError = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: err.message });
};

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listar = async (req, res) => {
  try {
    const { miembro, q, sort, select } = req.query;
    const filtro = {};
    if (miembro) filtro.miembros = miembro;
    if (q) filtro.nombre = { $regex: escaparRegex(q), $options: 'i' };

    let consulta = Proyecto.find(filtro)
      .populate('duenoId', 'nombre email')
      .populate('miembros', 'nombre email');
    if (sort) consulta = consulta.sort(sort.split(',').join(' '));
    if (select) consulta = consulta.select(select.split(',').join(' '));

    res.json(await consulta);
  } catch (err) {
    manejarError(res, err);
  }
};

const obtener = async (req, res) => {
  try {
    const proyecto = await Proyecto.findById(req.params.id)
      .populate('duenoId', 'nombre email')
      .populate('miembros', 'nombre email');
    if (!proyecto) return res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json(proyecto);
  } catch (err) {
    manejarError(res, err);
  }
};

const crear = async (req, res) => {
  try {
    const proyecto = await Proyecto.create(req.body);
    res.status(201).json(proyecto);
  } catch (err) {
    manejarError(res, err);
  }
};

const crearBulk = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Se esperaba un arreglo de proyectos' });
    }
    const proyectos = await Proyecto.insertMany(req.body);
    res.status(201).json(proyectos);
  } catch (err) {
    manejarError(res, err);
  }
};

const actualizar = async (req, res) => {
  try {
    const proyecto = await Proyecto.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!proyecto) return res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json(proyecto);
  } catch (err) {
    manejarError(res, err);
  }
};

const eliminar = async (req, res) => {
  try {
    const proyecto = await Proyecto.findByIdAndDelete(req.params.id);
    if (!proyecto) return res.status(404).json({ error: 'Proyecto no encontrado' });
    await Tarea.deleteMany({ proyectoId: proyecto._id }); // sin proyecto, sus tareas quedarían huérfanas
    res.json(proyecto);
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = { listar, obtener, crear, crearBulk, actualizar, eliminar };