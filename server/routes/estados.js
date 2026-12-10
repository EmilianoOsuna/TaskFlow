const express = require('express');
const ctrl = require('../controllers/estados');
const validarId = require('../middlewares/validarId');

const router = express.Router();

// Aquí van las rutas de /api/estados (ver EQUIPO.md)

router.get('/', ctrl.listar);
router.post('/bulk', ctrl.crearBulk);
router.post('/', ctrl.crear);
router.put('/:id', validarId, ctrl.actualizar);
router.delete('/:id', validarId, ctrl.eliminar);

module.exports = router;