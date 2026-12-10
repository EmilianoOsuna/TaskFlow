// Esquema y modelo Proyecto (colección proyectos).
const mongoose = require('mongoose');

const proyectoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, trim: true },
    duenoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    miembros: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }],
    fechaEntrega: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Proyecto', proyectoSchema, 'Proyectos');