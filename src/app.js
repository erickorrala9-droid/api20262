import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// importar las rutas
import clientesRoutes from './routes/clientes.routes.js'
import productosRoutes from './routes/productos.routes.js'
import loginRoutes from './routes/login.routes.js'
import pedidosRoutes from './routes/pedidos.routes.js'
// fin rutas

const app = express();
app.use(express.json());

// agregar permisos
app.use(cors());

// Hacer pública la carpeta uploads (antes de las rutas)
const uploadsPath = path.resolve(__dirname, './uploads');
console.log('Carpeta uploads expuesta en:', uploadsPath); // Log para verificar
app.use('/uploads', express.static(uploadsPath));

// indicar las rutas
app.use('/api', clientesRoutes);
app.use('/api', productosRoutes);
app.use('/api', loginRoutes);
app.use('/api', pedidosRoutes);

// Middleware para rutas no encontradas (404)
app.use((req, res) => {
    console.log('RUTA NO ENCONTRADA:', req.method, req.originalUrl);
    res.status(404).json({
        message: "Endpoint not found"
    })
})

export default app;