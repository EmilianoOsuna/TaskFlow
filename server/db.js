const mongoose = require('mongoose');

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Conexión exitosa a MongoDB'))
    .catch(err => console.log('Error al conectar a MongoDB', err));

module.exports = mongoose;
