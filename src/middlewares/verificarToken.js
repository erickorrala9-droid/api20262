import jwt from "jsonwebtoken"
import { JWT_SECRET } from "../config.js"

//revisa que la petición traiga un token válido antes de entrar a la ruta
export const verificarToken = (req, res, next) => {
    //el token llega en la cabecera: Authorization: Bearer <token>
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
        return res.status(401).json({ message: "Token requerido" })
    }

    jwt.verify(token, JWT_SECRET, (error, decoded) => {
        if (error) {
            return res.status(403).json({ message: "Token inválido o expirado" })
        }
        req.usuario = decoded
        next()
    })
}