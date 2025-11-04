import { Router } from "express";
import { pedido_item, Pedido, Producto } from "../models/index.js";

const router = Router();

// Obtener todos los items de pedidos
router.get("/", async (req, res) => {
    try {
        const pedido_items = await pedido_item.findAll({
            include: [
                {
                    model: Pedido,
                    as: 'pedido',
                    attributes: ['id_pedido', 'numero_pedido', 'fecha_pedido']
                },
                {
                    model: Producto,
                    as: 'producto',
                    attributes: ['id_producto', 'nombre', 'precio']
                }
            ]
        });
        res.status(200).json(pedido_items);
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Crear nuevo item de pedido
router.post("/", async (req, res) => {
    try {
        const nuevoItem = await pedido_item.create(req.body);
        res.status(201).json(nuevoItem);
    }catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Obtener item de pedido por ID
router.get("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const pedido_item = await pedido_item.findByPk(id, {
            include: [
                {
                    model: Pedido,
                    as: 'pedido'
                },
                {
                    model: Producto,
                    as: 'producto'
                }
            ]
        });
        if(pedido_item){
            res.status(200).json(pedido_item);
        }else{
            res.status(404).json({message: "item de pedido no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Obtener items de un pedido específico
router.get("/pedido/:pedidoId", async(req, res) => {
    try {
        const {pedidoId} = req.params;
        const items = await pedido_item.findAll({
            where: { id_pedido: pedidoId },
            include: [
                {
                    model: Producto,
                    as: 'producto'
                }
            ]
        });
        res.status(200).json(items);
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Actualizar item de pedido
router.put("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const [updated] = await pedido_item.update(req.body, {
            where: { id_pedido_item: id }
        });
        if(updated) {
            const itemActualizado = await pedido_item.findByPk(id);
            res.status(200).json(itemActualizado);
        } else {
            res.status(404).json({message: "item de pedido no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Eliminar item de pedido
router.delete("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const deleted = await pedido_item.destroy({
            where: { id_pedido_item: id }
        });
        if(deleted) {
            res.status(200).json({message: "item de pedido eliminado correctamente"});
        } else {
            res.status(404).json({message: "item de pedido no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

export default router;