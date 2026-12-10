const express = require('express');
const ctrl = require('../controllers/usuarios');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.get('/', ctrl.listar);
router.post('/', ctrl.crear);
router.post('/bulk', ctrl.crearBulk);
router.get('/:id', validarId, ctrl.obtenerPorId);

module.exports = router;
