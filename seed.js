import mongoose from "mongoose";
import dotenv from "dotenv";
import Usuario from "./models/usuario.js";
import Producto from "./models/productos.js";
import conectarBD from "./bd/bd.js";

dotenv.config();

async function seedDatabase() {
    try {
        await conectarBD();
        console.log("✓ Conectado a la base de datos");

        // Limpiar datos existentes (comentar si no deseas eliminar datos)
        // await Usuario.deleteMany({});
        // await Producto.deleteMany({});
        // console.log("✓ Datos anteriores eliminados");

        // Crear administrador por defecto
        const adminExistente = await Usuario.findOne({ email: "admin@example.com" });
        if (!adminExistente) {
            const admin = new Usuario({
                nombre: "Administrador",
                email: "admin@example.com",
                password: "admin123",
                role: "admin",
                avatar: null
            });
            await admin.save();
            console.log("✓ Administrador creado: admin@example.com / admin123");
        } else {
            console.log("✓ Administrador ya existe");
        }

        // Crear usuario de prueba
        const usuarioExistente = await Usuario.findOne({ email: "usuario@example.com" });
        if (!usuarioExistente) {
            const usuario = new Usuario({
                nombre: "Usuario de Prueba",
                email: "usuario@example.com",
                password: "user123",
                role: "user",
                avatar: null
            });
            await usuario.save();
            console.log("✓ Usuario creado: usuario@example.com / user123");
        } else {
            console.log("✓ Usuario de prueba ya existe");
        }

        // Verificar si hay productos
        const productosCount = await Producto.countDocuments();
        if (productosCount === 0) {
            const productos = [
                {
                    nombre: "Camiseta Premium",
                    descripcion: "Camiseta de algodón 100% con diseño moderno",
                    precio: 29.99,
                    stock: 50,
                    categoria: "Hombre"
                },
                {
                    nombre: "Jeans Clásicos",
                    descripcion: "Jeans azul oscuro, corte recto",
                    precio: 79.99,
                    stock: 30,
                    categoria: "Hombre"
                },
                {
                    nombre: "Vestido de Verano",
                    descripcion: "Vestido ligero y cómodo para verano",
                    precio: 45.99,
                    stock: 25,
                    categoria: "Mujer"
                },
                {
                    nombre: "Chaqueta de Cuero",
                    descripcion: "Chaqueta de cuero genuino con forro",
                    precio: 159.99,
                    stock: 15,
                    categoria: "Mujer"
                },
                {
                    nombre: "Zapatillas Deportivas",
                    descripcion: "Zapatillas cómodas para correr",
                    precio: 89.99,
                    stock: 40,
                    categoria: "Accesorios"
                }
            ];

            await Producto.insertMany(productos);
            console.log(`✓ ${productos.length} productos creados`);
        } else {
            console.log(`✓ Ya existen ${productosCount} productos en la BD`);
        }

        console.log("\n✅ Base de datos inicializada correctamente");
        process.exit(0);
    } catch (error) {
        console.error("❌ Error inicializando la base de datos:", error);
        process.exit(1);
    }
}

seedDatabase();
