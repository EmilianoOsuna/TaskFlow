const express = require('express');

const ctrl = require('../controllers/proyectos');
const validarId = require('../middlewares/validarId');

const router = express.Router();

router.get('/', ctrl.listar);
router.get('/:id', validarId, ctrl.obtener);
router.post('/bulk', ctrl.crearBulk);
router.post('/', ctrl.crear);
router.put('/:id', validarId, ctrl.actualizar);
router.delete('/:id', validarId, ctrl.eliminar);

module.exports = router;


