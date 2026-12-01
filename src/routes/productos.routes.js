import { Router } from "express";
import { getProductos, getProductosXid, postProductos, putProductos, patchProductos, deleteProductos, patchImagenProducto } from "../controladores/productosCtrl.js"
import { verificarToken } from "../middlewares/verificarToken.js"
import upload from "../middlewares/upload.js"

const router = Router();

//todas las rutas pasan primero por verificarToken
router.get('/productos', verificarToken, getProductos)
router.get('/productos/:id', verificarToken, getProductosXid)
router.post('/productos', verificarToken, upload.single('imagen'), postProductos)
router.put('/productos/:id', verificarToken, putProductos)
router.patch('/productos/:id', verificarToken, patchProductos)
router.delete('/productos/:id', verificarToken, deleteProductos)
export default router
