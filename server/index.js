const express = require('express');
const morgan = require('morgan');
const { conectar } = require('./db');

const noEncontrado = require('./middlewares/noEncontrado');

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(express.static('public')); // frontend compilado (npm run build); en Vercel lo sirve su CDN

// Antes de cualquier ruta de la API, asegura la conexión con MongoDB (503 con la causa real si no hay)
app.use('/api', async (req, res, next) => {
    try {
        await conectar();
        next();
    } catch (err) {
        res.status(503).json({ error: 'No se pudo conectar a MongoDB: ' + err.message });
    }
});

// Rutas de la API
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
