import { Router } from "express";
import { Administrador } from "../models/index.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = Router();

// Clave secreta para JWT (debería estar en variable de entorno)
const JWT_SECRET = process.env.JWT_SECRET || "tu_clave_secreta_muy_segura";

// Middleware para verificar token
const verificarToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
        return res.status(403).json({ message: "Token no proporcionado" });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.adminId = decoded.id;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token inválido o expirado" });
    }
};

// Obtener todos los administradores (protegido)
router.get("/", verificarToken, async (req, res) => {
    try {
        const administradores = await Administrador.findAll({
            attributes: { exclude: ['password'] }
        });
        res.status(200).json(administradores);
    } catch(error) {
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

// Crear nuevo administrador (protegido)
router.post("/", verificarToken, async (req, res) => {
    try {
        const { usuario, password } = req.body;
        
        // Validar datos
        if (!usuario || !password) {
            return res.status(400).json({ message: "Usuario y contraseña son requeridos" });
        }
        
        // Encriptar contraseña
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const nuevoAdmin = await Administrador.create({
            usuario,
            password: hashedPassword
        });
        
        const { password: _, ...adminSinPassword } = nuevoAdmin.toJSON();
        res.status(201).json(adminSinPassword);
    } catch(error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: "El usuario ya existe" });
        }
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

// Obtener administrador por ID (protegido)
router.get("/:id", verificarToken, async(req, res) => {
    try {
        const { id } = req.params;
        const administrador = await Administrador.findByPk(id, {
            attributes: { exclude: ['password'] }
        });
        
        if (administrador) {
            res.status(200).json(administrador);
        } else {
            res.status(404).json({ message: "administrador no encontrado" });
        }
    } catch(error) {
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

// Login de administrador (público)
router.post("/login", async(req, res) => {
    try {
        const { usuario, password } = req.body;
        
        // Validar datos
        if (!usuario || !password) {
            return res.status(400).json({ message: "Usuario y contraseña son requeridos" });
        }
        
        const admin = await Administrador.findOne({
            where: { usuario: usuario }
        });
        
        if (!admin) {
            return res.status(401).json({ message: "Credenciales inválidas" });
        }
        
        // Comparar contraseña encriptada
        const passwordValido = await bcrypt.compare(password, admin.password);
        
        if (passwordValido) {
            // Generar token JWT
            const token = jwt.sign(
                { id: admin.id, usuario: admin.usuario },
                JWT_SECRET,
                { expiresIn: '24h' } // Token expira en 24 horas
            );
            
            const { password: _, ...adminSinPassword } = admin.toJSON();
            
            res.status(200).json({
                message: "Login exitoso",
                token: token,
                administrador: adminSinPassword
            });
        } else {
            res.status(401).json({ message: "Credenciales inválidas" });
        }
    } catch(error) {
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

// Actualizar administrador (protegido)
router.put("/:id", verificarToken, async(req, res) => {
    try {
        const { id } = req.params;
        const { password, ...otrosDatos } = req.body;
        
        let datosActualizar = otrosDatos;
        
        // Si se proporciona nueva contraseña, encriptarla
        if (password) {
            datosActualizar.password = await bcrypt.hash(password, 10);
        }
        
        const [updated] = await Administrador.update(datosActualizar, {
            where: { id: id }
        });
        
        if (updated) {
            const adminActualizado = await Administrador.findByPk(id, {
                attributes: { exclude: ['password'] }
            });
            res.status(200).json(adminActualizado);
        } else {
            res.status(404).json({ message: "administrador no encontrado" });
        }
    } catch(error) {
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

// Eliminar administrador (protegido)
router.delete("/:id", verificarToken, async(req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Administrador.destroy({
            where: { id: id }
        });
        
        if (deleted) {
            res.status(200).json({ message: "administrador eliminado correctamente" });
        } else {
            res.status(404).json({ message: "administrador no encontrado" });
        }
    } catch(error) {
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

// Ruta para verificar si el token es válido
router.get("/verify/token", verificarToken, async(req, res) => {
    try {
        const admin = await Administrador.findByPk(req.adminId, {
            attributes: { exclude: ['password'] }
        });
        
        if (admin) {
            res.status(200).json({ valid: true, administrador: admin });
        } else {
            res.status(404).json({ valid: false, message: "Administrador no encontrado" });
        }
    } catch(error) {
        res.status(500).json({ message: "error de servidor", error: error.message });
    }
});

export default router;