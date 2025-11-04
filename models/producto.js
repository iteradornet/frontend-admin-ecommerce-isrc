import { DataTypes } from "sequelize";
import sequelize from "../DB/conection.js";

const Producto = sequelize.define('producto', {
    id_producto: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_categoria: {  // Este campo debe coincidir con categoria.id
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'categoria',
            key: 'id'  // ← Aquí está la clave: apunta a 'id', no a 'id_categoria'
        }
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    precio: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    fecha_creacion: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    marca: {
        type: DataTypes.STRING,
        allowNull: true
    },
    imagen_url: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: "producto",
    timestamps: false
});

export default Producto;