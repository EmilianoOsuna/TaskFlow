const Tarea = require('../models/Tarea');

// Responde según el tipo de error: 400 (validación o id inválido) o 500
const responderError = (res, e) => {
    if (e.name === 'ValidationError' || e.name === 'CastError') {
        return res.status(400).json({ error: e.message });
    }
    res.status(500).json({ error: e.message });
};

// Escapa los caracteres especiales para que ?q= se busque como texto normal
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/tareas
// Filtros: ?proyecto= ?estado= ?asignado= ?prioridad= ?q=
// Extras: ?sort=campo (o -campo, separados por coma) y ?select=campo1,campo2
const obtenerTareas = async (req, res) => {
    try {
        const { proyecto, estado, asignado, prioridad, q, sort, select } = req.query;

        const filtro = {};
        if (proyecto) filtro.proyectoId = proyecto;
        if (estado) filtro.estadoId = estado;
        if (asignado) filtro.asignadoA = asignado;
        if (prioridad) filtro.prioridad = prioridad;
        if (typeof q === 'string' && q.trim()) {
            filtro.titulo = { $regex: escaparRegex(q.trim()), $options: 'i' };
        }

        let consulta = Tarea.find(filtro);
        if (sort) consulta = consulta.sort(String(sort).split(',').join(' '));
        if (select) consulta = consulta.select(String(select).split(',').join(' '));

        const tareas = await consulta
            .populate('estadoId', 'nombre')
            .populate('asignadoA', 'nombre');

        res.status(200).json(tareas);
    } catch (e) {
        responderError(res, e);
    }
};

// GET /api/tareas/:id
const obtenerTarea = async (req, res) => {
    try {
        const tarea = await Tarea.findById(req.params.id)
            .populate('estadoId', 'nombre')
            .populate('asignadoA', 'nombre');

        if (!tarea) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        res.status(200).json(tarea);
    } catch (e) {
        responderError(res, e);
    }
};

module.exports = {
    obtenerTareas,
    obtenerTarea
};