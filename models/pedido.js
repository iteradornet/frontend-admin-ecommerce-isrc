import { DataTypes } from "sequelize";
import sequelize from "../DB/conection.js";

const Pedido = sequelize.define('pedido', {
    id_pedido: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_usuario: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuario',
            key: 'id_usuario'
        }
    },
    numero_pedido: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    fecha_pedido: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    estado: {
        type: DataTypes.ENUM('pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'),
        allowNull: false,
        defaultValue: 'pendiente'
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    tableName: "pedido",
    timestamps: false
});

export default Pedido;