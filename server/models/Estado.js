// Esquema y modelo Estado (colección estados).
const mongoose = require('mongoose');

const estadoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    orden: { type: Number, required: true, min: 0 },
    color: {
      type: String,
      trim: true,
      match: [/^#[0-9a-fA-F]{6}$/, 'El color debe tener formato #rrggbb'],
    },
    esFinal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Estado', estadoSchema, 'Estados');