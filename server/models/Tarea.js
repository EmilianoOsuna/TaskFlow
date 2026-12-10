// Esquema y modelo Tarea (colección tareas).
const mongoose = require('mongoose');

const tareaSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: [true, 'El título es obligatorio'],
        trim: true
    },
    descripcion: {
        type: String,
        trim: true
    },
    proyectoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Proyecto',
        required: [true, 'El proyecto es obligatorio']
    },
    estadoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Estado',
        required: [true, 'El estado es obligatorio']
    },
    asignadoA: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    },
    prioridad: {
        type: String,
        enum: {
            values: ['alta', 'media', 'baja'],
            message: 'La prioridad debe ser alta, media o baja'
        },
        default: 'media'
    },
    fechaLimite: {
        type: Date
    },
    horas: {
        type: Number,
        min: [0, 'Las horas no pueden ser negativas']
    },
    orden: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

tareaSchema.index({ proyectoId: 1, estadoId: 1, orden: 1 });

module.exports = mongoose.model('Tarea', tareaSchema, 'tareas');
