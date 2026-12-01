import { Router } from "express";
import { getPedidos, getPedidosXid, postPedidos, putPedidos, patchPedidos, deletePedidos } from "../controladores/pedidosCtrl.js"
import { verificarToken } from "../middlewares/verificarToken.js"

const router = Router();

router.get('/pedidos', verificarToken, getPedidos)
router.get('/pedidos/:id', verificarToken, getPedidosXid)
router.post('/pedidos', verificarToken, postPedidos)
router.put('/pedidos/:id', verificarToken, putPedidos)
router.patch('/pedidos/:id', verificarToken, patchPedidos)
router.delete('/pedidos/:id', verificarToken, deletePedidos)

export default router