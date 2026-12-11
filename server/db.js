const mongoose = require('mongoose');

// Conexión a MongoDB. En Vercel cada instancia de la función se conecta la primera vez que la usan;
// si ese intento falla, la siguiente petición vuelve a intentar (antes la instancia se quedaba rota).
let conexion = null;
const conectar = () => {
    conexion ??= mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
        .then(() => console.log('Conexión exitosa a MongoDB'))
        .catch((err) => {
            conexion = null;
            console.log('Error al conectar a MongoDB:', err.message);
            throw err;
        });
    return conexion;
};

conectar().catch(() => {}); // conecta al arrancar; si falla, se reintenta en la siguiente petición

module.exports = { conectar };
