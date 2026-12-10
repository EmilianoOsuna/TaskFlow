const path = require('path');
const express = require('express');
const morgan = require('morgan');
require('./db');

const noEncontrado = require('./middlewares/noEncontrado');

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist'))); // el frontend ya compilado

// Rutas de la API: cada compañero trabaja solo en su archivo de routes/
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/proyectos', require('./routes/proyectos'));
app.use('/api/estados', require('./routes/estados'));
app.use('/api/tareas', require('./routes/tareas'));
app.use('/api', noEncontrado);

// En local levanta el servidor; en Vercel se exporta la app como función
if (require.main === module) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Servidor escuchando en: http://localhost:${port}`));
}

module.exports = app;
