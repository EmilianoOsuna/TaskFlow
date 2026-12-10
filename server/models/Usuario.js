const { Schema, model } = require('mongoose');

const usuarioSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es requerido'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es requerido'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El email no tiene un formato válido'],
    },
    passwordHash: {
      type: String,
      required: [true, 'La contraseña es requerida'],
      select: false,
    },
    rol: {
      type: String,
      enum: {
        values: ['admin', 'miembro'],
        message: 'El rol debe ser "admin" o "miembro"',
      },
      default: 'miembro',
    },
  },
  {
    timestamps: true,
    collection: 'Usuarios',
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

module.exports = model('Usuario', usuarioSchema);
