const express = require('express');

const ctrl = require('../controllers/proyectos');
// const validarId = require('../middlewares/validarId');

const router = express.Router();

router.get('/', ctrl.listar);

module.exports = router;


