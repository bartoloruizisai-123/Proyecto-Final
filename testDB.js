import mongoose from "mongoose";
import dotenv from "dotenv";
import Producto from "./models/productos.js";
import Usuario from "./models/usuario.js";
import conectarBD from "./bd/bd.js";

dotenv.config();

async function testDB() {
    try {
        await conectarBD();
        console.log("\n=== TEST DE BASE DE DATOS ===\n");

        // Contar productos
        const productosCount = await Producto.countDocuments();
        console.log(`📦 Total de productos: ${productosCount}`);

        if (productosCount > 0) {
            console.log("\n📋 Productos en BD:");
            const productos = await Producto.find({}).limit(5);
            productos.forEach((p, i) => {
                console.log(`  ${i+1}. ${p.nombre} - Stock: ${p.stock} - Precio: $${p.precio}`);
            });
        }

        // Contar usuarios
        const usuariosCount = await Usuario.countDocuments();
        console.log(`\n👥 Total de usuarios: ${usuariosCount}`);

        if (usuariosCount > 0) {
            console.log("\n📋 Usuarios en BD:");
            const usuarios = await Usuario.find({}).limit(5);
            usuarios.forEach((u, i) => {
                console.log(`  ${i+1}. ${u.nombre} (${u.email}) - Rol: ${u.role}`);
            });
        }

        console.log("\n✅ Test completado\n");
        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error.message);
        process.exit(1);
    }
}

testDB();
