const express = require('express');
const ctrl = require('../controllers/usuarios');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.get('/', ctrl.listar);
router.post('/', ctrl.crear);
router.post('/bulk', ctrl.crearBulk);
router.post('/login', ctrl.login);
router.get('/:id', validarId, ctrl.obtenerPorId);
router.put('/:id', validarId, ctrl.actualizar);
router.delete('/:id', validarId, ctrl.eliminar);

module.exports = router;
