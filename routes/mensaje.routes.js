import { Router } from "express";
import Mensaje from "../models/mensaje.js";

const router = Router();

router.get("/:productoId/mensajes", async (req, res) => {
    try {
        const { productoId } = req.params;
        const mensajes = await Mensaje.findAll({
            where: {
                productoId: productoId
            }
        });
        res.status(200).json(mensajes);
    } catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

router.post("/:productoId/mensajes", async (req, res) => {
    try {
        const { productoId } = req.params;
        const { texto } = req.body;
        
        if (!texto) {
            return res.status(400).json({message: "El texto del mensaje es requerido"});
        }
        
        const nuevoMensaje = await Mensaje.create({
            texto: texto,
            productoId: productoId
        });
        
        res.status(201).json(nuevoMensaje);
    } catch(error) {
        res.status(500).json({message: "error de servidor", error: error.message});
    }
});

export default router;