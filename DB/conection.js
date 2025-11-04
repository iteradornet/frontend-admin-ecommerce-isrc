import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config()

const db_name = process.env.DB_NAME
const dbHost = process.env.DB_HOST
const dbUser = process.env.DB_USER
const dbPassword = process.env.DB_PASSWORD
const dbPort = process.env.DB_PORT


const sequelize = new Sequelize(db_name, dbUser, "", {
    host: dbHost,
    port: dbPort,
    dialect: "mysql",
    logging: false,
})

export default sequelize;