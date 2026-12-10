const express = require('express');
const router = express.Router();
const validarId = require('../middlewares/validarId');
const { obtenerTareas, obtenerTarea } = require('../controllers/tareas');

router.get('/', obtenerTareas);
router.get('/:id', validarId, obtenerTarea);

module.exports = router;
