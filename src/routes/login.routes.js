import { Router } from "express";
import { postLogin } from "../controladores/loginCtrl.js"


const router = Router();

router.post('/login', postLogin)


export default router
