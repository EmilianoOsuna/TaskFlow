const Usuario = require('../models/Usuario');

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const manejarError = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  return res.status(500).json({ error: err.message });
};

const listar = async (req, res) => {
  try {
    const { rol, q, sort, select } = req.query;
    const filtro = {};

    if (rol) {
      filtro.rol = rol;
    }

    if (q && q.trim()) {
      const regex = new RegExp(escaparRegex(q.trim()), 'i');
      filtro.$or = [{ nombre: regex }, { email: regex }];
    }

    let query = Usuario.find(filtro);

    if (sort) {
      query = query.sort(sort.split(',').join(' '));
    }

    if (select) {
      const campos = select
        .split(',')
        .map((c) => c.trim())
        .filter((c) => c && c.replace(/^[+-]/, '') !== 'passwordHash');
      if (campos.length) {
        query = query.select(campos.join(' '));
      }
    }

    const usuarios = await query;
    res.json(usuarios);
  } catch (err) {
    manejarError(res, err);
  }
};

const obtenerPorId = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(usuario);
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = {
  listar,
  obtenerPorId,
};
