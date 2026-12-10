const { isValidObjectId } = require('mongoose');

// Responde 400 si req.params.id no es un ObjectId válido
// Uso en un router: router.put('/:id', validarId, ctrl.actualizar)
module.exports = (req, res, next) => {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Id no válido' });
    next();
};
