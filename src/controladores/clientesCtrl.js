import { response } from "express";
import { conmysql } from "../bd.js"

//listar los clientes - select  * from clientes 

export const getClientes= async(req, res)=>{
    try {
        const [result]=await conmysql.query('select * from clientes')
        res.json({
            total: result.length,
            data: result

        })
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}

//buscar por ID
export const getClientesXid= async(req, res)=>{
    try {
        const [result]=await conmysql.query('select * from clientes where cli_id=?',[req.params.id])
        res.json({
            total: result.length,
            data: result

        })
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}


//insertar cliente con post
export const postClientes= async(req, res)=>{
    try {
        //hacer de esta manera solo evita repetir req.body en cada valor.
        const { cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad }=req.body

        const [result] = await conmysql.query('insert into clientes (cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad, cli_fecha_creacion) values (?,?,?,?,?,?,?,NOW())',
        [cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad])

        res.json({
            message: "Cliente registrado",
            id: result.insertId

        })


    } catch (error) {
        console.log(error);
        return res.status(500).json({message: "Error en el servidor"});
    }
}


//modificar cliente con put - todos los campos
export const putClientes = async(req, res)=>{
    try {

        //se añaden estas constantes igualmente para no repetir en cada vez que se usan
        const {id}=req.params
        const {cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad}=req.body

        const [result]= await conmysql.query('update clientes set cli_identificacion=?, cli_nombre=?, cli_telefono=?, cli_correo=?, cli_direccion=?, cli_pais=?, cli_ciudad=? where cli_id=?',
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad, id])

            if (result.affectedRows<=0){
                return res.status(404).json({message: "Cliente no encontrado."})
            }

            //Solo para mostrar el cliente despues del cambio
            const [fila]=await conmysql.query('select * from clientes where cli_id=?',[id])
            res.json(fila[0])


    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}



//modificar cliente con patch
export const patchClientes= async(req, res)=>{
    try {

        //igualmente las variables
         //se añaden estas constantes igualmente para no repetir en cada vez que se usan
        const {id}=req.params
        const {cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad}=req.body

        //se usa ifnull, que hace que si el campo no se envía, se queda con el valor que ya tenía
        const [result]= await conmysql.query('update clientes set cli_identificacion=ifnull(?, cli_identificacion), cli_nombre=ifnull(?,cli_nombre), cli_telefono=ifnull(?,cli_telefono), cli_correo=ifnull(?,cli_correo), cli_direccion=ifnull(?,cli_direccion), cli_pais=ifnull(?,cli_pais), cli_ciudad=ifnull(?,cli_ciudad) where cli_id=?',
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad, id])

            if (result.affectedRows<=0){
                return res.status(404).json({message: "Cliente no encontrado."})
            }

            //Solo para mostrar el cliente despues del cambio
            const [fila]=await conmysql.query('select * from clientes where cli_id=?',[id])        
            res.json(fila[0])
        
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }
}

//delete cliente
export const deleteClientes= async(req, res)=>{
    try {
        const [result]=await conmysql.query('delete from clientes where cli_id=?',[req.params.id])

        if(result.affectedRows<=0){
            return res.status(404).json({message: "Cliente no encontrado"})
        }

        res.json({message: "Cliente eliminado"})
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}


