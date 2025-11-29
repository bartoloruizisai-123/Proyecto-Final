import Usuario from "../models/usuario.js";

export async function registrarUsuario({ nombre, email, password, avatar }) {
    const usuarioExiste = await Usuario.findOne({ email });
    if (usuarioExiste) throw new Error("El email ya está registrado");
    
    const usuario = new Usuario({ nombre, email, password, avatar, role: 'user' });
    return await usuario.save();
}

export async function nuevoUsuario({ nombre, email, avatar }) {
    const usuario = new Usuario({ nombre, email, avatar });
    return await usuario.save();
}

export async function mostrarUsuarios() {
    return await Usuario.find({});
}

export async function buscarUsuarioPorID(id) {
    return await Usuario.findById(id);
}

export async function editarUsuario({ id, nombre, email, avatar }) {
    const update = { nombre, email, avatar };
    return await Usuario.findByIdAndUpdate(id, update, { new: true });
}

export async function cambiarRol(id, nuevoRol) {
    return await Usuario.findByIdAndUpdate(id, { role: nuevoRol }, { new: true });
}

export async function borrarUsuario(id) {
    return await Usuario.findByIdAndDelete(id);
}

export async function buscarUsuarioPorEmail(email) {
    return await Usuario.findOne({ email });
}
