const express = require('express');
const router = express.Router();
const validarId = require('../middlewares/validarId');
const {
    obtenerTareas,
    obtenerTarea,
    crearTarea,
    crearTareasBulk
} = require('../controllers/tareas');

router.get('/', obtenerTareas);
router.get('/:id', validarId, obtenerTarea);
router.post('/', crearTarea);
router.post('/bulk', crearTareasBulk);

module.exports = router;