const express = require('express');

const ctrl = require('../controllers/proyectos');
// const validarId = require('../middlewares/validarId');

const router = express.Router();

router.get('/', ctrl.listar);
router.post('/bulk', ctrl.crearBulk);
router.post('/', ctrl.crear);

module.exports = router;


