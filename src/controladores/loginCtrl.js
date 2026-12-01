import jwt from "jsonwebtoken"
import { conmysql } from "../bd.js"
import { JWT_SECRET } from "../config.js"

//login - con el usuario y la clave devuelve el token y el menú que le corresponde a su rol
export const postLogin= async(req, res)=>{
    try {
        const { usr_usuario, usr_clave }=req.body

        //inner join entre usuarios, roles, roles_menus y menus
        //solo se toman los menús con rme_ver=1 (los que el rol puede ver)
        const [result]=await conmysql.query('select m.men_nombre, m.men_icono, m.men_url from usuarios u inner join roles r on u.rol_id=r.rol_id inner join roles_menus rm on r.rol_id=rm.rol_id inner join menus m on rm.men_id=m.men_id where u.usr_usuario=? and u.usr_clave=? and u.usr_activo=1 and rm.rme_ver=1 and m.men_activo=1 order by m.men_orden, m.men_id',
            [usr_usuario, usr_clave])

        //si no hay filas, el usuario o la clave no son correctos
        if (result.length<=0){
            return res.status(401).json({message: "Usuario o clave incorrectos"})
        }

        //se crea el token con el usuario, firmado con la clave secreta y con duración de 1 hora
        const token=jwt.sign({usr_usuario: usr_usuario}, JWT_SECRET, {expiresIn: '1h'})

        res.json({
            token: token,
            menu: result
        })

    } catch (error) {
        console.log(error);
        return res.status(500).json({message: "Error en el servidor"});
    }
}