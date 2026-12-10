// Lógica de estados: listar (filtros), crear, crear en bulk, actualizar, eliminar.
const Estado = require('../models/Estado');

const manejarError = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: err.message });
};

const listar = async (req, res) => {
  try {
    const { sort, select } = req.query;

    let consulta = Estado.find().sort(sort ? sort.split(',').join(' ') : 'orden');
    if (select) consulta = consulta.select(select.split(',').join(' '));

    res.json(await consulta);
  } catch (err) {
    manejarError(res, err);
  }
};

const obtener = async (req, res) => {
  try {
    const estado = await Estado.findById(req.params.id);
    if (!estado) return res.status(404).json({ error: 'Estado no encontrado' });
    res.json(estado);
  } catch (err) {
    manejarError(res, err);
  }
};

const crear = async (req, res) => {
  try {
    const estado = await Estado.create(req.body);
    res.status(201).json(estado);
  } catch (err) {
    manejarError(res, err);
  }
};

const crearBulk = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Se esperaba un arreglo de estados' });
    }
    const estados = await Estado.insertMany(req.body);
    res.status(201).json(estados);
  } catch (err) {
    manejarError(res, err);
  }
};

const actualizar = async (req, res) => {
  try {
    const estado = await Estado.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!estado) return res.status(404).json({ error: 'Estado no encontrado' });
    res.json(estado);
  } catch (err) {
    manejarError(res, err);
  }
};

const eliminar = async (req, res) => {
  try {
    const estado = await Estado.findByIdAndDelete(req.params.id);
    if (!estado) return res.status(404).json({ error: 'Estado no encontrado' });
    res.json(estado);
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = { listar, obtener, crear, crearBulk, actualizar, eliminar };