const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');

const SALT_ROUNDS = 10;

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const manejarError = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ error: 'El email ya está registrado' });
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

const crear = async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;
    if (!password || typeof password !== 'string' || !password.trim()) {
      return res.status(400).json({ error: 'La contraseña es requerida' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const usuario = await Usuario.create({ nombre, email, passwordHash, rol });
    res.status(201).json(usuario);
  } catch (err) {
    manejarError(res, err);
  }
};

const crearBulk = async (req, res) => {
  try {
    if (!Array.isArray(req.body) || req.body.length === 0) {
      return res.status(400).json({ error: 'Se requiere un arreglo de usuarios' });
    }

    const sinPassword = req.body.some(
      (u) => !u || !u.password || typeof u.password !== 'string' || !u.password.trim()
    );
    if (sinPassword) {
      return res.status(400).json({ error: 'Todos los usuarios deben incluir password' });
    }

    const docs = await Promise.all(
      req.body.map(async ({ nombre, email, password, rol }) => ({
        nombre,
        email,
        passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
        rol,
      }))
    );

    const creados = await Usuario.insertMany(docs);
    res.status(201).json(creados);
  } catch (err) {
    manejarError(res, err);
  }
};

const actualizar = async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;
    const datos = {};

    if (nombre !== undefined) datos.nombre = nombre;
    if (email !== undefined) datos.email = email;
    if (rol !== undefined) datos.rol = rol;

    if (password !== undefined) {
      if (typeof password !== 'string' || !password.trim()) {
        return res.status(400).json({ error: 'La contraseña no es válida' });
      }
      datos.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    }

    const usuario = await Usuario.findByIdAndUpdate(req.params.id, datos, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(usuario);
  } catch (err) {
    manejarError(res, err);
  }
};

const eliminar = async (req, res) => {
  try {
    const usuario = await Usuario.findByIdAndDelete(req.params.id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ mensaje: 'Usuario eliminado', usuario });
  } catch (err) {
    manejarError(res, err);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Se requieren email y password' });
    }

    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() }).select(
      '+passwordHash'
    );
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const valido = await bcrypt.compare(password, usuario.passwordHash);
    if (!valido) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    res.status(200).json(usuario);
  } catch (err) {
    manejarError(res, err);
  }
};

module.exports = {
  listar,
  obtenerPorId,
  crear,
  crearBulk,
  actualizar,
  eliminar,
  login,
};
