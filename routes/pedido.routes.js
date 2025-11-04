import { Router } from "express";
import { Pedido, Usuario, pedido_item, Producto } from "../models/index.js";

const router = Router();

// Obtener todos los pedidos
router.get("/", async (req, res) => {
    try {
        const pedidos = await Pedido.findAll({
            include: [
                {
                    model: Usuario,
                    as: 'usuario',
                    attributes: ['id_usuario', 'nombre', 'apellido', 'email']
                },
                {
                    model: pedido_item,
                    as: 'items',
                    include: [
                        {
                            model: Producto,
                            as: 'producto',
                            attributes: ['id_producto', 'nombre', 'precio']
                        }
                    ]
                }
            ]
        });
        res.status(200).json(pedidos);
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Crear nuevo pedido
router.post("/", async (req, res) => {
    try {
        const nuevoPedido = await Pedido.create(req.body);
        res.status(201).json(nuevoPedido);
    }catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Obtener pedido por ID
router.get("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const pedido = await Pedido.findByPk(id, {
            include: [
                {
                    model: Usuario,
                    as: 'usuario',
                    attributes: ['id_usuario', 'nombre', 'apellido', 'email']
                },
                {
                    model: pedido_item,
                    as: 'items',
                    include: [
                        {
                            model: Producto,
                            as: 'producto'
                        }
                    ]
                }
            ]
        });
        if(pedido){
            res.status(200).json(pedido);
        }else{
            res.status(404).json({message: "pedido no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Obtener pedidos de un usuario
router.get("/usuario/:usuarioId", async(req, res) => {
    try {
        const {usuarioId} = req.params;
        const pedidos = await Pedido.findAll({
            where: { id_usuario: usuarioId },
            include: [
                {
                    model: pedido_item,
                    as: 'items',
                    include: [
                        {
                            model: Producto,
                            as: 'producto'
                        }
                    ]
                }
            ],
            order: [['fecha_pedido', 'DESC']]
        });
        res.status(200).json(pedidos);
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Actualizar estado del pedido
router.put("/:id/estado", async(req, res) => {
    try {
        const {id} = req.params;
        const { estado } = req.body;
        const [updated] = await Pedido.update(
            { estado }, 
            { where: { id_pedido: id } }
        );
        if(updated) {
            const pedidoActualizado = await Pedido.findByPk(id);
            res.status(200).json(pedidoActualizado);
        } else {
            res.status(404).json({message: "pedido no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

// Actualizar pedido
router.put("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const [updated] = await Pedido.update(req.body, {
            where: { id_pedido: id }
        });
        if(updated) {
            const pedidoActualizado = await Pedido.findByPk(id);
            res.status(200).json(pedidoActualizado);
        } else {
            res.status(404).json({message: "pedido no encontrado"});
        }
    }
    catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

export default router;