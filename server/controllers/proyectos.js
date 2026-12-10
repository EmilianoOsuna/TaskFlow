// Lógica de proyectos: listar (filtros), crear, crear en bulk, actualizar, eliminar.
const Proyecto = require('../models/Proyecto');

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

module.exports = { listar };