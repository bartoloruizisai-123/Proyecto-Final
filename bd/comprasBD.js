import Compra from "../models/compra.js";

export async function crearCompra({ usuario_id, producto_id, cantidad, precio_unitario }) {
    const total = cantidad * precio_unitario;
    const compra = new Compra({
        usuario_id,
        producto_id,
        cantidad,
        precio_unitario,
        total,
        estado: 'completada'
    });
    return await compra.save();
}

export async function obtenerComprasUsuario(usuario_id) {
    return await Compra.find({ usuario_id })
        .populate('producto_id')
        .populate('usuario_id')
        .sort({ fecha_compra: -1 });
}

export async function obtenerTodasLasCompras() {
    return await Compra.find({})
        .populate('producto_id')
        .populate('usuario_id')
        .sort({ fecha_compra: -1 });
}

export async function obtenerComprasPorProducto(producto_id) {
    return await Compra.find({ producto_id })
        .populate('usuario_id')
        .sort({ fecha_compra: -1 });
}

export async function cancelarCompra(compra_id) {
    return await Compra.findByIdAndUpdate(
        compra_id,
        { estado: 'cancelada' },
        { new: true }
    );
}
