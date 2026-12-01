import { Router } from "express";
import { getClientes, getClientesXid, postClientes, putClientes, patchClientes, deleteClientes } from "../controladores/clientesCtrl.js"
import { verificarToken } from "../middlewares/verificarToken.js"


const router = Router();

router.get('/clientes', verificarToken, getClientes)
router.get('/clientes/:id', verificarToken, getClientesXid)
router.post('/clientes', verificarToken, postClientes)
router.put('/clientes/:id', verificarToken, putClientes)
router.patch('/clientes/:id', verificarToken, patchClientes)
router.delete('/clientes/:id', verificarToken, deleteClientes)

export default router