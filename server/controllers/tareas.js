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

// POST /api/tareas
const crearTarea = async (req, res) => {
    try {
        const tarea = await new Tarea(req.body).save();
        res.status(201).json(tarea);
    } catch (e) {
        responderError(res, e);
    }
};

// POST /api/tareas/bulk
// Recibe un arreglo de tareas. Si alguna no es válida, no se guarda ninguna.
const crearTareasBulk = async (req, res) => {
    try {
        if (!Array.isArray(req.body) || req.body.length === 0) {
            return res.status(400).json({ error: 'Se esperaba un arreglo con al menos una tarea' });
        }
        const tareas = await Tarea.insertMany(req.body);
        res.status(201).json(tareas);
    } catch (e) {
        responderError(res, e);
    }
};

// PUT /api/tareas/:id
// Actualiza solo los campos que se envían y vuelve a validarlos
const actualizarTarea = async (req, res) => {
    try {
        const cambios = req.body;
        if (!cambios || typeof cambios !== 'object' || Array.isArray(cambios) || Object.keys(cambios).length === 0) {
            return res.status(400).json({ error: 'No se enviaron campos para actualizar' });
        }

        const tarea = await Tarea.findByIdAndUpdate(
            req.params.id,
            { $set: cambios },
            { new: true, runValidators: true }
        );

        if (!tarea) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        res.status(200).json(tarea);
    } catch (e) {
        responderError(res, e);
    }
};

// DELETE /api/tareas/:id
const eliminarTarea = async (req, res) => {
    try {
        const tarea = await Tarea.findByIdAndDelete(req.params.id);

        if (!tarea) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        res.status(200).json({ mensaje: 'Tarea eliminada', tarea });
    } catch (e) {
        responderError(res, e);
    }
};

module.exports = {
    obtenerTareas,
    obtenerTarea,
    crearTarea,
    crearTareasBulk,
    actualizarTarea,
    eliminarTarea
};