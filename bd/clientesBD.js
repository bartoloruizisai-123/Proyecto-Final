import Cliente from "../models/cliente.js";

export async function crearCliente(usuario_id) {
    const cliente = new Cliente({ usuario_id, productos: [], total_gastado: 0 });
    return await cliente.save();
}

export async function obtenerClientePorUsuario(usuario_id) {
    return await Cliente.findOne({ usuario_id });
}

// Acepta tanto (usuario_id, producto_id, cantidad, precio_unitario)
// como un solo objeto { usuario_id, producto_id, cantidad, precio_unitario }
export async function agregarCompra(...args) {
    let usuario_id, producto_id, cantidad, precio_unitario;

    if (args.length === 1 && typeof args[0] === 'object') {
        ({ usuario_id, producto_id, cantidad, precio_unitario } = args[0]);
    } else {
        [usuario_id, producto_id, cantidad, precio_unitario] = args;
    }

    let cliente = await Cliente.findOne({ usuario_id });

    if (!cliente) {
        cliente = new Cliente({ usuario_id, productos: [] });
    }

    cliente.productos.push({
        producto_id,
        cantidad,
        precio_unitario,
        fecha_compra: new Date()
    });

    cliente.total_gastado += (parseFloat(cantidad) || 0) * (parseFloat(precio_unitario) || 0);
    return await cliente.save();
}

export async function obtenerComprasUsuario(usuario_id) {
    return await Cliente.findOne({ usuario_id }).populate('productos.producto_id');
}
