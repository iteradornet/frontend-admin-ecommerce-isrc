// models/index.js

import sequelize from "../DB/conection.js";
import Categoria from "./categoria.js";
import Usuario from "./usuario.js";
import Producto from "./producto.js";
import Pedido from "./pedido.js";
import pedido_item from "./pedido_item.js";
import Carrito from "./carrito.js";
import Administrador from "./administrador.js";
import ImagenProducto from "./imagen_producto.js";


// ============================================
// RELACIONES DE LA BASE DE DATOS
// ============================================

// -------------------- CATEGORÍA - PRODUCTO --------------------
// Una categoría puede tener varios productos
Categoria.hasMany(Producto, {
    foreignKey: 'id_categoria',
    sourceKey: 'id',  // La clave primaria de Categoria es 'id'
    as: 'productos'
});

// Un producto pertenece a una categoría
Producto.belongsTo(Categoria, {
    foreignKey: 'id_categoria',
    targetKey: 'id',  // La clave primaria de Categoria es 'id'
    as: 'categoria'
});

// -------------------- PRODUCTO - IMAGEN_PRODUCTO --------------------
// Un producto puede tener varias imágenes
Producto.hasMany(ImagenProducto, {
    foreignKey: 'id_producto',
    sourceKey: 'id_producto',
    as: 'imagenes',
    onDelete: 'CASCADE' // Si eliminas el producto, elimina sus imágenes automáticamente
});

// Una imagen pertenece a un producto
ImagenProducto.belongsTo(Producto, {
    foreignKey: 'id_producto',
    targetKey: 'id_producto',
    as: 'producto'
});

// -------------------- USUARIO - PEDIDO --------------------
// Un usuario puede crear varios pedidos
Usuario.hasMany(Pedido, {
    foreignKey: 'id_usuario',
    sourceKey: 'id_usuario',
    as: 'pedidos'
});

// Un pedido pertenece a un usuario
Pedido.belongsTo(Usuario, {
    foreignKey: 'id_usuario',
    targetKey: 'id_usuario',
    as: 'usuario'
});

// -------------------- PEDIDO - PEDIDO_ITEM --------------------
// Un pedido puede tener varios items
Pedido.hasMany(pedido_item, {
    foreignKey: 'id_pedido',
    sourceKey: 'id_pedido',
    as: 'items'
});

// Un item pertenece a un pedido
pedido_item.belongsTo(Pedido, {
    foreignKey: 'id_pedido',
    targetKey: 'id_pedido',
    as: 'pedido'
});

// -------------------- PRODUCTO - PEDIDO_ITEM --------------------
// Un producto puede estar en varios items de pedidos
Producto.hasMany(pedido_item, {
    foreignKey: 'id_producto',
    sourceKey: 'id_producto',
    as: 'pedido_items'
});

// Un item de pedido pertenece a un producto
pedido_item.belongsTo(Producto, {
    foreignKey: 'id_producto',
    targetKey: 'id_producto',
    as: 'producto'
});

// -------------------- USUARIO - CARRITO --------------------
// Un usuario puede tener varios items en el carrito
Usuario.hasMany(Carrito, {
    foreignKey: 'id_usuario',
    sourceKey: 'id_usuario',
    as: 'carritoItems'
});

// Un item del carrito pertenece a un usuario
Carrito.belongsTo(Usuario, {
    foreignKey: 'id_usuario',
    targetKey: 'id_usuario',
    as: 'usuario'
});

// -------------------- PRODUCTO - CARRITO --------------------
// Un producto puede estar en varios carritos
Producto.hasMany(Carrito, {
    foreignKey: 'id_producto',
    sourceKey: 'id_producto',
    as: 'carritoItems'
});

// Un item del carrito pertenece a un producto
Carrito.belongsTo(Producto, {
    foreignKey: 'id_producto',
    targetKey: 'id_producto',
    as: 'producto'
});

// ============================================
// EXPORTACIONES
// ============================================
export {
    sequelize, 
    Categoria, 
    Usuario, 
    Producto, 
    Pedido, 
    pedido_item, 
    Carrito, 
    Administrador,
    ImagenProducto // ← NUEVA EXPORTACIÓN
};