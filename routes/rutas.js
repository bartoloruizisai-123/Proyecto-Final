import { Router } from "express";
import fs from "fs";
import path from "path";
import multer from "multer";
import { users, requireAuth, requireRole, requireAdmin, requireUser } from "../auth/auth.js";
import {
    nuevoProducto,
    mostrarProductos,
    buscarProductoPorID,
    editarProducto,
    borrarProducto,
    buscarProductoPorNombre,
    comprarProducto,
} from "../bd/productosBD.js";
import {
    registrarUsuario,
    nuevoUsuario,
    mostrarUsuarios,
    buscarUsuarioPorID,
    editarUsuario,
    borrarUsuario,
    cambiarRol,
    buscarUsuarioPorEmail,
} from "../bd/usuariosBD.js";
import {
    agregarCompra,
    obtenerComprasUsuario,
} from "../bd/clientesBD.js";
import {
    crearCompra,
    obtenerComprasUsuario as obtenerComprasUsuarioBD,
} from "../bd/comprasBD.js";

// Multer setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(process.cwd(), "public", "uploads"));
    },
    filename: function (req, file, cb) {
        const unique = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
        cb(null, unique);
    },
});
const upload = multer({ storage });

const router = Router();

const categorias = ["Hombre", "Mujer", "Niños", "Accesorios"];

router.get("/", (req, res) => {
    if (req.session && req.session.user) return res.redirect("/home");
    return res.render("login", { error: null });
});

router.get("/login", (req, res) => {
    return res.redirect("/");
});

router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        
        let usuario = await buscarUsuarioPorEmail(username);
        
        if (!usuario) {
            const found = users.find((u) => u.username === username && u.password === password);
            if (!found) {
                return res.status(401).render("login", { error: "Credenciales inválidas" });
            }
            req.session.user = { username: found.username, role: found.role };
            return res.redirect("/home");
        }
        
        if (usuario.password !== password) {
            return res.status(401).render("login", { error: "Credenciales inválidas" });
        }
        
        req.session.user = { 
            id: usuario._id, 
            username: usuario.email, 
            nombre: usuario.nombre,
            role: usuario.role 
        };
        return res.redirect("/home");
    } catch (err) {
        res.status(500).render("login", { error: err.message });
    }
});

router.get("/registro", (req, res) => {
    res.render("registro", { error: null });
});

router.post("/registro", upload.single('avatar'), async (req, res) => {
    try {
        const { nombre, email, password } = req.body;
        const avatar = req.file ? req.file.filename : null;
        
        if (!nombre || !email || !password) {
            return res.status(400).render("registro", { error: "Todos los campos son requeridos" });
        }
        
        const usuario = await registrarUsuario({ nombre, email, password, avatar });
        
        req.session.user = { 
            id: usuario._id, 
            username: usuario.email, 
            nombre: usuario.nombre,
            role: usuario.role 
        };
        
        res.redirect("/home");
    } catch (err) {
        res.status(400).render("registro", { error: err.message });
    }
});

router.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
});

router.get("/home", requireAuth, (req, res) => {
    const user = req.session.user;
    res.render("home", { categorias, user });
});

router.get("/info/:c/:texto", (req, res) => {
    const c = req.params.c;
    const texto = req.params.texto;
    res.render("info", { c, texto });
});

router.get("/productos", async (req, res) => {
    try {
        const { categoria } = req.query;
        let productosBD = await mostrarProductos();
        if (categoria) {
            productosBD = productosBD.filter((p) => p.categoria === categoria);
        }
        console.log("GET /productos - items:", productosBD.length);
        const user = req.session && req.session.user ? req.session.user : null;
        res.render("mostrarProductos", { productosBD, user });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Formulario nuevo producto (SOLO ADMIN)
router.get("/nuevoProducto", requireAdmin, (req, res) => {
    res.render("nuevoProducto", { user: req.session.user });
});

// Crear producto (SOLO ADMIN)
router.post("/nuevoProducto", requireAdmin, async (req, res) => {
    try {
        await nuevoProducto(req.body);
        res.redirect("/productos");
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Editar producto - formulario (SOLO ADMIN)
router.get("/editarProducto/:id", requireAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        const productoBD = await buscarProductoPorID(id);
        if (!productoBD) return res.status(404).send("Producto no encontrado");
        res.render("editarProducto", { productoBD, user: req.session.user });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Guardar edición (SOLO ADMIN)
router.post("/editarProducto", requireAdmin, async (req, res) => {
    try {
        await editarProducto(req.body);
        res.redirect("/productos");
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Borrar producto (SOLO ADMIN)
router.get("/borrarProducto/:id", requireAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        await borrarProducto(id);
        res.redirect("/productos");
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Comprar producto
router.post("/comprarProducto", requireAuth, async (req, res) => {
    try {
        const { id, cantidad } = req.body;
        await comprarProducto({ id, cantidad });
        res.redirect("/productos");
    } catch (err) {
        res.status(400).send(err.message);
    }
});

// Buscar por nombre
router.post("/buscarProducto", requireAuth, async (req, res) => {
    try {
        const productosBD = await buscarProductoPorNombre(req.body.buscar);
        res.render("mostrarProductos", { productosBD });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/usuarios', requireAdmin, async (req, res) => {
    try {
        const usuarios = await mostrarUsuarios();
        res.render('mostrarUsuarios', { usuarios, user: req.session.user });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/nuevoUsuario', requireAdmin, (req, res) => {
    res.render('nuevoUsuario', { user: req.session.user });
});

router.post('/nuevoUsuario', requireAdmin, upload.single('avatar'), async (req, res) => {
    try {
        const { nombre, email } = req.body;
        const avatar = req.file ? req.file.filename : null;
        await nuevoUsuario({ nombre, email, avatar });
        res.redirect('/usuarios');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/perfil/:id', requireAuth, async (req, res) => {
    try {
        const id = req.params.id;
        const usuario = await buscarUsuarioPorID(id);
        if (!usuario) return res.status(404).send('Usuario no encontrado');
        res.render('perfilUsuario', { usuario, user: req.session.user });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/editarUsuario/:id', requireAuth, async (req, res) => {
    try {
        const id = req.params.id;
        const usuario = await buscarUsuarioPorID(id);
        if (!usuario) return res.status(404).send('Usuario no encontrado');
        res.render('editarUsuario', { usuario, user: req.session.user });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.post('/editarUsuario', requireAuth, upload.single('avatar'), async (req, res) => {
    try {
        const { id, nombre, email } = req.body;
        const usuarioActual = await buscarUsuarioPorID(id);
        if (!usuarioActual) return res.status(404).send('Usuario no encontrado');

        let avatarFilename = usuarioActual.avatar || null;
        if (req.file) {
            if (avatarFilename) {
                const rutaAntigua = path.join(process.cwd(), 'public', 'uploads', avatarFilename);
                fs.unlink(rutaAntigua, (err) => { if (err) console.warn('No se pudo borrar archivo anterior:', err.message); });
            }
            avatarFilename = req.file.filename;
        }

        await editarUsuario({ id, nombre, email, avatar: avatarFilename });
        res.redirect('/perfil/' + id);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/borrarUsuario/:id', requireAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        const usuario = await buscarUsuarioPorID(id);
        if (!usuario) return res.status(404).send('Usuario no encontrado');

        if (usuario.avatar) {
            const ruta = path.join(process.cwd(), 'public', 'uploads', usuario.avatar);
            fs.unlink(ruta, (err) => { if (err) console.warn('No se pudo borrar avatar:', err.message); });
        }

        await borrarUsuario(id);
        res.redirect('/usuarios');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/admin/dashboard', requireRole('admin'), (req, res) => {
    res.render('adminDashboard', { user: req.session.user });
});

// Ruta protegida para comprar producto (requiere autenticación)
router.post('/comprar', requireAuth, async (req, res) => {
    try {
        const { productoId, cantidad } = req.body;
        const usuarioId = req.session.user.id;
        
        if (!productoId || !cantidad || cantidad < 1) {
            return res.status(400).json({ error: 'Producto y cantidad inválidos' });
        }
        
        const producto = await buscarProductoPorID(productoId);
        if (!producto) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        
        // Verificar existencias suficientes
        if (producto.stock < cantidad) {
            return res.status(400).json({ error: `Stock insuficiente. Disponibles: ${producto.stock}` });
        }
        
        // Procesar la compra y actualizar inventario
        await comprarProducto({ id: productoId, cantidad });
        
        // Registrar la compra en la tabla Compra
        await crearCompra({
            usuario_id: usuarioId,
            producto_id: productoId,
            cantidad,
            precio_unitario: producto.precio,
        });
        
        return res.json({ 
            success: true, 
            message: 'Compra realizada exitosamente',
            producto: producto.nombre,
            cantidad: cantidad,
            total: producto.precio * cantidad
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Ruta para ver historial de compras del usuario
router.get('/historialCompras', requireAuth, async (req, res) => {
    try {
        const usuarioId = req.session.user.id;
        const compras = await obtenerComprasUsuarioBD(usuarioId);
        res.render('historialCompras', { 
            compras: compras || [],
            user: req.session.user 
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Ruta protegida admin para cambiar rol de usuario
router.post('/admin/cambiarRol/:id', requireAdmin, async (req, res) => {
    try {
        const { nuevoRol } = req.body;
        const usuarioId = req.params.id;
        
        if (!['user', 'admin'].includes(nuevoRol)) {
            return res.status(400).json({ error: 'Rol inválido' });
        }
        
        const usuario = await buscarUsuarioPorID(usuarioId);
        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        await cambiarRol(usuarioId, nuevoRol);
        
        res.json({ 
            success: true, 
            message: `Usuario ${usuario.nombre} ahora es ${nuevoRol}` 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Ruta para ver lista de todos los usuarios (admin only)
router.get('/admin/usuarios', requireAdmin, async (req, res) => {
    try {
        const usuarios = await mostrarUsuarios();
        res.render('adminUsuarios', { usuarios, user: req.session.user });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

export default router;