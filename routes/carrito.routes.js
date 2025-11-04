import { Router } from "express";
import { Carrito, Usuario, Producto } from "../models/index.js";

const router = Router();

// Obtener carrito de un usuario
router.get("/usuario/:usuarioId", async (req, res) => {
    try {
        const {usuarioId} = req.params;
        const carrito = await Carrito.findAll({
            where: { id_usuario: usuarioId },
            include: [
                {
                    model: Producto,
                    as: 'producto'
                }
            ]
        });
        res.status(200).json(carrito);
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Agregar producto al carrito
router.post("/", async (req, res) => {
    try {
        const nuevoItem = await Carrito.create(req.body);
        res.status(201).json(nuevoItem);
    }catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Obtener item específico del carrito
router.get("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const carritoItem = await Carrito.findByPk(id, {
            include: [
                {
                    model: Producto,
                    as: 'producto'
                },
                {
                    model: Usuario,
                    as: 'usuario',
                    attributes: ['id_usuario', 'nombre', 'apellido']
                }
            ]
        });
        if(carritoItem){
            res.status(200).json(carritoItem);
        }else{
            res.status(404).json({message: "item del carrito no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Actualizar cantidad de un item del carrito
router.put("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const { cantidad } = req.body;
        
        // Calcular nuevo subtotal
        const carritoItem = await Carrito.findByPk(id);
        if (!carritoItem) {
            return res.status(404).json({message: "item del carrito no encontrado"});
        }
        
        const nuevoSubtotal = carritoItem.precio_unitario * cantidad;
        
        const [updated] = await Carrito.update(
            { cantidad, subtotal: nuevoSubtotal }, 
            { where: { id: id } }
        );
        
        if(updated) {
            const itemActualizado = await Carrito.findByPk(id);
            res.status(200).json(itemActualizado);
        } else {
            res.status(404).json({message: "item del carrito no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Eliminar item del carrito
router.delete("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const deleted = await Carrito.destroy({
            where: { id: id }
        });
        if(deleted) {
            res.status(200).json({message: "item eliminado del carrito"});
        } else {
            res.status(404).json({message: "item del carrito no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Vaciar carrito de un usuario
router.delete("/usuario/:usuarioId", async(req, res) => {
    try {
        const {usuarioId} = req.params;
        const deleted = await Carrito.destroy({
            where: { id_usuario: usuarioId }
        });
        res.status(200).json({message: `Se eliminaron ${deleted} items del carrito`});
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

export default router;