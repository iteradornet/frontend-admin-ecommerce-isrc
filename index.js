import express from "express";
import cors from "cors";
import sequelize from "./DB/conection.js";
import categoriaRoutes from "./routes/categoria.routes.js";
import usuarioRoutes from "./routes/usuario.routes.js";
import productoRoutes from "./routes/producto.routes.js";
import pedidoRoutes from "./routes/pedido.routes.js";
import carritoRoutes from "./routes/carrito.routes.js";
import pedido_itemRoutes from "./routes/pedido_Item.routes.js";
import administradorRoutes from "./routes/administrador.routes.js";
import mensajesRoutes from "./routes/mensaje.routes.js";

const app = express();

const PORT = 3000;

// Configurar CORS para permitir acceso desde cualquier origen
app.use(cors({
    origin: '*', // Permite acceso desde cualquier dominio
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: false // Cambiar a true si necesitas enviar cookies
}));

app.get("/", (req, res) => {
    res.send("Todo Funciona OK");
});

app.use(express.json());

//aca van las rutas.
app.use("/categorias", categoriaRoutes);
app.use("/usuarios", usuarioRoutes);
app.use("/productos", productoRoutes);
app.use("/pedidos", pedidoRoutes);
app.use("/carrito", carritoRoutes);
app.use("/pedido-items", pedido_itemRoutes);
app.use("/administradores", administradorRoutes);
app.use("/productos", mensajesRoutes);

app.listen(PORT, () => {
    console.log("SERVIDOR FUNCIONANDO EN EL PUERTO " + PORT);
});

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log("Te conectaste con exito");
        await sequelize.sync({ force: false });
        console.log("Modelo sincronizado con la base de datos");
    } catch (error) {
        console.log("No se pudo conectar a la base de datos", error);
    }
}

import bcrypt from 'bcrypt';
const hash = await bcrypt.hash('admin123', 10);
console.log(hash);

startServer();