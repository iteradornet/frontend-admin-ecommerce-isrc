import { Router } from "express";
import Categoria  from "../models/categoria.js";

const router = Router();

router.get("/", async (req, res)=> {
    try {
        const categoria = await Categoria.findAll()
        res.status(200).json(categoria)
    }
    catch(error) {
        res.status(500).json({message:"error de servidor", error: error.message})
    }
})

router.post("/",  async (req, res)=> {
    try {
        const nuevaCategoria = await Categoria.create(req.body)
        res.status(201).json(nuevaCategoria)
    }catch(error) {
        res.status(500).json({message:"error de servidor", error: error.message})
    }
}) 

router.get("/:id", async(req, res) => {
    try {
        const {id} = req.params
        const categoria = await Categoria.findByPk(id)
        if(categoria){
            res.status(200).json(categoria)
        }else{
            res.status(404).json({message:"categoria no encontrada"})
        }
    }
    catch(error) {
        res.status(500).json({message:"error de servidor", error: error.message})
    }
})

router.put("/:id", async(req, res) => {
    try {
        const {id} = req.params
        const categoria = await Categoria.findByPk(id)
        
        if(!categoria){
            return res.status(404).json({message:"categoria no encontrada"})
        }
        
        await categoria.update(req.body)
        res.status(200).json(categoria)
    }
    catch(error) {
        res.status(500).json({message:"error de servidor", error: error.message})
    }
})

export default router;