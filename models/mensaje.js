import { DataTypes } from "sequelize";
import sequelize from "../DB/conection.js";


const Mensaje = sequelize.define('mensaje', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    texto: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    productoId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

}, {tableName:"mensaje"})

export default Mensaje