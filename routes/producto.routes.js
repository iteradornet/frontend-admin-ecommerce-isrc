import { Router } from "express";
import { Producto, Categoria, ImagenProducto } from "../models/index.js";
import upload from "../middleware/upload.middleware.js";
import { uploadToFTP, deleteFromFTP } from "../services/ftp.service.js";

const router = Router();

// Obtener todos los productos CON PAGINACIÓN E IMÁGENES
router.get("/", async (req, res) => {
    try {
        const { page = 1, limit = 10, categoriaId, activo = true } = req.query;
        const offset = (page - 1) * limit;
        
        const whereClause = { activo };
        if (categoriaId) {
            whereClause.id_categoria = categoriaId;
        }
        
        const productos = await Producto.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: Categoria,
                    as: 'categoria',
                    attributes: ['id', 'nombre']
                },
                {
                    model: ImagenProducto,
                    as: 'imagenes',
                    attributes: ['id_imagen', 'url', 'es_principal', 'orden'],
                    order: [['orden', 'ASC']]
                }
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [
                ['id_producto', 'DESC'],
                [{ model: ImagenProducto, as: 'imagenes' }, 'orden', 'ASC']
            ]
        });
        
        res.status(200).json({
            success: true,
            data: productos.rows,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(productos.count / limit),
                totalItems: productos.count,
                itemsPerPage: parseInt(limit)
            }
        });
    }
    catch(error) {
        res.status(500).json({
            success: false,
            message: "error de servidor", 
            error: error.message
        });
    }
});

// Crear nuevo producto CON MÚLTIPLES IMÁGENES
router.post("/", upload.array('imagenes', 5), async (req, res) => {
    try {
        // Crear producto primero
        const nuevoProducto = await Producto.create(req.body);
        
        // Si hay imágenes, subirlas y crear registros
        if (req.files && req.files.length > 0) {
            for (let i = 0; i < req.files.length; i++) {
                const file = req.files[i];
                const uploadResult = await uploadToFTP(file);
                
                await ImagenProducto.create({
                    id_producto: nuevoProducto.id_producto,
                    url: uploadResult.url,
                    es_principal: i === 0, // Primera imagen es principal
                    orden: i
                });
            }
        }
        
        // Obtener producto completo con imágenes
        const productoCompleto = await Producto.findByPk(nuevoProducto.id_producto, {
            include: [
                {
                    model: Categoria,
                    as: 'categoria',
                    attributes: ['id', 'nombre']
                },
                {
                    model: ImagenProducto,
                    as: 'imagenes',
                    order: [['orden', 'ASC']]
                }
            ]
        });
        
        res.status(201).json({
            success: true,
            data: productoCompleto
        });
    } catch(error) {
        res.status(500).json({
            success: false,
            message: "error de servidor", 
            error: error.message
        });
    }
});

// Obtener producto por ID CON IMÁGENES
router.get("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        const producto = await Producto.findByPk(id, {
            include: [
                {
                    model: Categoria,
                    as: 'categoria'
                },
                {
                    model: ImagenProducto,
                    as: 'imagenes',
                    order: [['orden', 'ASC']]
                }
            ]
        });
        if(producto){
            res.status(200).json({
                success: true,
                data: producto
            });
        }else{
            res.status(404).json({
                success: false,
                message: "producto no encontrado"
            });
        }
    }
    catch(error) {
        res.status(500).json({
            success: false,
            message: "error de servidor", 
            error: error.message
        });
    }
});

// Obtener productos por categoría CON IMÁGENES
router.get("/categoria/:categoriaId", async(req, res) => {
    try {
        const {categoriaId} = req.params;
        const productos = await Producto.findAll({
            where: { id_categoria: categoriaId, activo: true },
            include: [
                {
                    model: Categoria,
                    as: 'categoria'
                },
                {
                    model: ImagenProducto,
                    as: 'imagenes',
                    order: [['orden', 'ASC']]
                }
            ],
            order: [
                ['id_producto', 'DESC'],
                [{ model: ImagenProducto, as: 'imagenes' }, 'orden', 'ASC']
            ]
        });
        res.status(200).json({
            success: true,
            data: productos
        });
    }
    catch(error) {
        res.status(500).json({
            success: false,
            message: "error de servidor", 
            error: error.message
        });
    }
});

// Actualizar producto (sin modificar imágenes)
router.put("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        
        const productoActual = await Producto.findByPk(id);
        
        if(!productoActual) {
            return res.status(404).json({
                success: false,
                message: "producto no encontrado"
            });
        }
        
        // Actualizar solo los datos del producto (no las imágenes)
        await Producto.update(
            req.body,
            { where: { id_producto: id } }
        );
        
        // Obtener producto actualizado con imágenes
        const productoActualizado = await Producto.findByPk(id, {
            include: [
                {
                    model: Categoria,
                    as: 'categoria'
                },
                {
                    model: ImagenProducto,
                    as: 'imagenes',
                    order: [['orden', 'ASC']]
                }
            ]
        });
        
        res.status(200).json({
            success: true,
            data: productoActualizado
        });
        
    }
    catch(error) {
        res.status(500).json({
            success: false,
            message: "error de servidor", 
            error: error.message
        });
    }
});

// Eliminar producto (soft delete) Y TODAS SUS IMÁGENES
router.delete("/:id", async(req, res) => {
    try {
        const {id} = req.params;
        
        // Buscar producto con sus imágenes
        const producto = await Producto.findByPk(id, {
            include: [
                {
                    model: ImagenProducto,
                    as: 'imagenes'
                }
            ]
        });
        
        if(!producto) {
            return res.status(404).json({
                success: false,
                message: "producto no encontrado"
            });
        }
        
        // Eliminar todas las imágenes del FTP
        if (producto.imagenes && producto.imagenes.length > 0) {
            for (const imagen of producto.imagenes) {
                const fileName = imagen.url.split('/').pop();
                try {
                    await deleteFromFTP(fileName);
                } catch (error) {
                    console.error('Error al eliminar imagen del FTP:', error);
                }
            }
            
            // Eliminar registros de imágenes de la DB
            await ImagenProducto.destroy({
                where: { id_producto: id }
            });
        }
        
        // Desactivar producto
        await Producto.update(
            { activo: false }, 
            { where: { id_producto: id } }
        );
        
        res.status(200).json({
            success: true,
            message: "producto y sus imágenes eliminados correctamente"
        });
        
    }
    catch(error) {
        res.status(500).json({
            success: false,
            message: "error de servidor", 
            error: error.message
        });
    }
});

// ==========================================
// RUTAS ESPECÍFICAS PARA GESTIÓN DE IMÁGENES
// ==========================================

// Agregar imágenes a un producto existente
router.post("/:id/imagenes", upload.array('imagenes', 5), async (req, res) => {
    try {
        const { id } = req.params;
        
        const producto = await Producto.findByPk(id);
        if (!producto) {
            return res.status(404).json({
                success: false,
                message: "producto no encontrado"
            });
        }
        
        // Obtener el orden actual máximo
        const maxOrden = await ImagenProducto.max('orden', {
            where: { id_producto: id }
        }) || -1;
        
        const imagenesCreadas = [];
        
        if (req.files && req.files.length > 0) {
            for (let i = 0; i < req.files.length; i++) {
                const file = req.files[i];
                const uploadResult = await uploadToFTP(file);
                
                const imagen = await ImagenProducto.create({
                    id_producto: id,
                    url: uploadResult.url,
                    es_principal: false, // Las nuevas imágenes no son principales por defecto
                    orden: maxOrden + i + 1
                });
                
                imagenesCreadas.push(imagen);
            }
        }
        
        res.status(201).json({
            success: true,
            data: imagenesCreadas,
            message: `${imagenesCreadas.length} imagen(es) agregada(s) correctamente`
        });
    } catch(error) {
        res.status(500).json({
            success: false,
            message: "error al agregar imágenes",
            error: error.message
        });
    }
});

// Eliminar una imagen específica
router.delete("/:id/imagenes/:idImagen", async (req, res) => {
    try {
        const { id, idImagen } = req.params;
        
        const imagen = await ImagenProducto.findOne({
            where: { 
                id_imagen: idImagen,
                id_producto: id 
            }
        });
        
        if (!imagen) {
            return res.status(404).json({
                success: false,
                message: "imagen no encontrada"
            });
        }
        
        // No permitir eliminar si es la única imagen y es principal
        const cantidadImagenes = await ImagenProducto.count({
            where: { id_producto: id }
        });
        
        if (cantidadImagenes === 1 && imagen.es_principal) {
            return res.status(400).json({
                success: false,
                message: "no puedes eliminar la única imagen principal del producto"
            });
        }
        
        // Eliminar del FTP
        const fileName = imagen.url.split('/').pop();
        try {
            await deleteFromFTP(fileName);
        } catch (error) {
            console.error('Error al eliminar del FTP:', error);
        }
        
        // Si era la imagen principal, asignar otra como principal
        if (imagen.es_principal) {
            const otraImagen = await ImagenProducto.findOne({
                where: { 
                    id_producto: id,
                    id_imagen: { [Op.ne]: idImagen }
                },
                order: [['orden', 'ASC']]
            });
            
            if (otraImagen) {
                await otraImagen.update({ es_principal: true });
            }
        }
        
        // Eliminar de la DB
        await imagen.destroy();
        
        res.status(200).json({
            success: true,
            message: "imagen eliminada correctamente"
        });
    } catch(error) {
        res.status(500).json({
            success: false,
            message: "error al eliminar imagen",
            error: error.message
        });
    }
});

// Cambiar imagen principal
router.put("/:id/imagenes/:idImagen/principal", async (req, res) => {
    try {
        const { id, idImagen } = req.params;
        
        // Verificar que la imagen exista y pertenezca al producto
        const imagen = await ImagenProducto.findOne({
            where: { 
                id_imagen: idImagen,
                id_producto: id 
            }
        });
        
        if (!imagen) {
            return res.status(404).json({
                success: false,
                message: "imagen no encontrada"
            });
        }
        
        // Quitar es_principal de todas las imágenes del producto
        await ImagenProducto.update(
            { es_principal: false },
            { where: { id_producto: id } }
        );
        
        // Marcar la nueva como principal
        await ImagenProducto.update(
            { es_principal: true },
            { where: { id_imagen: idImagen } }
        );
        
        res.status(200).json({
            success: true,
            message: "imagen principal actualizada"
        });
    } catch(error) {
        res.status(500).json({
            success: false,
            message: "error al actualizar imagen principal",
            error: error.message
        });
    }
});

// Reordenar imágenes
router.put("/:id/imagenes/reordenar", async (req, res) => {
    try {
        const { id } = req.params;
        const { ordenImagenes } = req.body; // Array de { id_imagen, orden }
        
        if (!Array.isArray(ordenImagenes)) {
            return res.status(400).json({
                success: false,
                message: "se requiere un array de ordenImagenes con formato: [{id_imagen: 1, orden: 0}, ...]"
            });
        }
        
        // Actualizar orden de cada imagen
        for (const item of ordenImagenes) {
            await ImagenProducto.update(
                { orden: item.orden },
                { 
                    where: { 
                        id_imagen: item.id_imagen,
                        id_producto: id 
                    } 
                }
            );
        }
        
        res.status(200).json({
            success: true,
            message: "orden de imágenes actualizado correctamente"
        });
    } catch(error) {
        res.status(500).json({
            success: false,
            message: "error al reordenar imágenes",
            error: error.message
        });
    }
});

export default router;