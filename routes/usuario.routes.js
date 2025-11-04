import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Usuario } from "../models/index.js";

const router = Router();

// Middleware para verificar JWT
const verificarToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
        return res.status(401).json({ message: "Token no proporcionado" });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "tu_clave_secreta_aqui");
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token inválido o expirado" });
    }
};

// Login - Generar JWT
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Buscar usuario por email
        const usuario = await Usuario.findOne({ where: { email } });
        
        if (!usuario) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }
        
        // Verificar si está activo
        if (!usuario.activo) {
            return res.status(403).json({ message: "Usuario desactivado" });
        }
        
        // Comparar contraseña
        const passwordValida = await bcrypt.compare(password, usuario.password);
        
        if (!passwordValida) {
            return res.status(401).json({ message: "Contraseña incorrecta" });
        }
        
        // Generar token JWT
        const token = jwt.sign(
            { 
                id: usuario.id_usuario, 
                email: usuario.email,
                rol: usuario.rol 
            },
            process.env.JWT_SECRET || "tu_clave_secreta_aqui",
            { expiresIn: "24h" }
        );
        
        // Respuesta sin password
        const { password: _, ...usuarioSinPassword } = usuario.toJSON();
        
        res.status(200).json({
            message: "Login exitoso",
            token,
            usuario: usuarioSinPassword
        });
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});

// Obtener todos los usuarios (protegido)
router.get("/", verificarToken, async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: { exclude: ['password'] }
        });
        res.status(200).json(usuarios);
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});

// Crear nuevo usuario (registro)
router.post("/", async (req, res) => {
    try {
        const { password, ...datosUsuario } = req.body;
        
        // Validar que venga la contraseña
        if (!password) {
            return res.status(400).json({ message: "La contraseña es requerida" });
        }
        
        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const passwordEncriptada = await bcrypt.hash(password, salt);
        
        // Crear usuario con password encriptada
        const nuevoUsuario = await Usuario.create({
            ...datosUsuario,
            password: passwordEncriptada
        });
        
        // Generar token para login automático
        const token = jwt.sign(
            { 
                id: nuevoUsuario.id_usuario, 
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol 
            },
            process.env.JWT_SECRET || "tu_clave_secreta_aqui",
            { expiresIn: "24h" }
        );
        
        // Remover password de la respuesta
        const { password: _, ...usuarioSinPassword } = nuevoUsuario.toJSON();
        
        res.status(201).json({
            message: "Usuario creado exitosamente",
            token,
            usuario: usuarioSinPassword
        });
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});

// Obtener usuario por ID (protegido)
router.get("/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await Usuario.findByPk(id, {
            attributes: { exclude: ['password'] }
        });
        
        if (usuario) {
            res.status(200).json(usuario);
        } else {
            res.status(404).json({ message: "Usuario no encontrado" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});

// Actualizar usuario (protegido)
router.put("/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { password, ...datosActualizacion } = req.body;
        
        // Si se envía password, encriptarla
        if (password) {
            const salt = await bcrypt.genSalt(10);
            datosActualizacion.password = await bcrypt.hash(password, salt);
        }
        
        const [updated] = await Usuario.update(datosActualizacion, {
            where: { id_usuario: id }
        });
        
        if (updated) {
            const usuarioActualizado = await Usuario.findByPk(id, {
                attributes: { exclude: ['password'] }
            });
            res.status(200).json(usuarioActualizado);
        } else {
            res.status(404).json({ message: "Usuario no encontrado" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});

// Eliminar usuario - soft delete (protegido)
router.delete("/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const [updated] = await Usuario.update(
            { activo: false }, 
            { where: { id_usuario: id } }
        );
        
        if (updated) {
            res.status(200).json({ message: "Usuario desactivado correctamente" });
        } else {
            res.status(404).json({ message: "Usuario no encontrado" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});


// Login con Google
router.post("/login-google", async (req, res) => {
    try {
        const { email, nombre, photoURL, uid } = req.body;
        
        // Buscar si el usuario ya existe
        let usuario = await Usuario.findOne({ where: { email } });
        
        if (!usuario) {
            // Crear nuevo usuario
            usuario = await Usuario.create({
                email,
                nombre,
                foto: photoURL,
                firebase_uid: uid,
                password: await bcrypt.hash(uid, 10), // Password dummy
                activo: true,
                proveedor: 'google'
            });
        } else {
            // Actualizar datos si es necesario
            await usuario.update({
                firebase_uid: uid,
                foto: photoURL
            });
        }
        
        // Generar token JWT
        const token = jwt.sign(
            { 
                id: usuario.id_usuario, 
                email: usuario.email,
                rol: usuario.rol 
            },
            process.env.JWT_SECRET || "tu_clave_secreta_aqui",
            { expiresIn: "24h" }
        );
        
        const { password: _, ...usuarioSinPassword } = usuario.toJSON();
        
        res.status(200).json({
            message: "Login con Google exitoso",
            token,
            usuario: usuarioSinPassword
        });
    } catch (error) {
        res.status(500).json({ message: "Error de servidor", error: error.message });
    }
});

export default router;