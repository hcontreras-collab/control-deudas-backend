// En gasto.model.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const GastoSchema = new Schema({
    tipo: { type: String, required: true, enum: ['gasto', 'ingreso'] },
    descripcion: { type: String, required: true, trim: true },
    monto: { type: Number, required: true, min: 0 },
    categoria: { type: String, required: true, trim: true },
    fecha: { type: Date, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true } // 👈 Añade esta línea
}, {
    timestamps: true
});

const Gasto = mongoose.model('Gasto', GastoSchema);

module.exports = Gasto;