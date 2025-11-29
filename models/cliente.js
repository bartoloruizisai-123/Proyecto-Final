import mongoose from "mongoose";

const clienteSchema = new mongoose.Schema({
    usuario_id: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
    productos: [
        {
            producto_id: { type: mongoose.Schema.Types.ObjectId, ref: "Producto", required: true },
            cantidad: { type: Number, required: true },
            precio_unitario: { type: Number, required: true },
            fecha_compra: { type: Date, default: Date.now }
        }
    ],
    total_gastado: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Cliente", clienteSchema);
