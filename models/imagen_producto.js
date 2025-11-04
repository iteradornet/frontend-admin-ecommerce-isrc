import { DataTypes } from "sequelize";
import sequelize from "../DB/conection.js";

const ImagenProducto = sequelize.define('imagenProducto', {
    id_imagen: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_producto: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'producto', // nombre de la tabla productos
            key: 'id_producto'
        }
    },
    url: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    es_principal: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    orden: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, {
    tableName: "imagen_producto",
    timestamps: true,
    createdAt: 'creado_en',
    updatedAt: false
});

export default ImagenProducto;