const express = require('express');
const router = express.Router();
const validarId = require('../middlewares/validarId');
const {
    obtenerTareas,
    obtenerTarea,
    crearTarea,
    crearTareasBulk,
    actualizarTarea,
    eliminarTarea,
    moverTarea
} = require('../controllers/tareas');

router.get('/', obtenerTareas);
router.get('/:id', validarId, obtenerTarea);
router.post('/', crearTarea);
router.post('/bulk', crearTareasBulk);
router.put('/:id', validarId, actualizarTarea);
router.delete('/:id', validarId, eliminarTarea);
router.patch('/:id/mover', validarId, moverTarea);

module.exports = router;