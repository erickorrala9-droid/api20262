import { response } from "express";
import { conmysql } from "../bd.js"

//listar los productos - select  * from productos

export const getProductos= async(req, res)=>{
    try {
        const [result]=await conmysql.query('select * from productos')
        res.json({
            total: result.length,
            data: result

        })
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}

//buscar por ID
export const getProductosXid= async(req, res)=>{
    try {
        const [result]=await conmysql.query('select * from productos where prod_id=?',[req.params.id])
        res.json({
            total: result.length,
            data: result

        })
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}


//insertar productos con post
export const postProductos= async(req, res)=>{
    try {
        const { prod_codigo, prod_nombre, prod_descripcion, prod_stock, prod_stock_minimo, prod_precio, prod_activo }=req.body
        const prod_imagen= req.file ? `/uploads/${req.file.filename}`:null;

        const [result] = await conmysql.query('insert into productos (prod_codigo, prod_nombre, prod_descripcion, prod_stock, prod_stock_minimo, prod_precio, prod_activo, prod_imagen) values (?,?,?,?,?,?,?,?)',
        [prod_codigo, prod_nombre, prod_descripcion, prod_stock, prod_stock_minimo, prod_precio, prod_activo, prod_imagen])

        res.json({
            message: "Producto registrado",
            id: result.insertId
        })

    } catch (error) {
        console.log(error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({message: "Ya existe un producto con ese código"})
        }
        return res.status(500).json({message: "Error en el servidor"});
    }
}


//modificar producto con put - todos los campos
export const putProductos = async(req, res)=>{
    try {
        const {id}=req.params
        const { prod_codigo, prod_nombre, prod_descripcion, prod_stock, prod_stock_minimo, prod_precio, prod_activo }=req.body
        //si llega una imagen nueva se guarda su ruta; si no, ifnull conserva la que ya tenía
        const prod_imagen= req.file ? `/uploads/${req.file.filename}`:null;

        const [result]= await conmysql.query('update productos set prod_codigo=?, prod_nombre=?, prod_descripcion=?, prod_stock=?, prod_stock_minimo=?, prod_precio=?, prod_activo=?, prod_imagen=ifnull(?,prod_imagen) where prod_id=?',
            [prod_codigo, prod_nombre, prod_descripcion, prod_stock, prod_stock_minimo, prod_precio, prod_activo, prod_imagen, id])

        if (result.affectedRows<=0){
            return res.status(404).json({message: "Producto no encontrado."})
        }

        //Solo para mostrar el producto despues del cambio
        const [fila]=await conmysql.query('select * from productos where prod_id=?',[id])
        res.json(fila[0])

    } catch (error) {
        console.log(error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({message: "Ya existe un producto con ese código"})
        }
        return res.status(500).json({message: "Error en el servidor"});
    }
}



//modificar producto con patch - los campos que se envian
export const patchProductos= async(req, res)=>{
    try {

        //igualmente las variables
         //se añaden estas constantes igualmente para no repetir en cada vez que se usan
        const {id}=req.params
        const { prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen }=req.body

        //se usa ifnull, que hace que si el campo no se envía, se queda con el valor que ya tenía
        const [result]= await conmysql.query('update productos set prod_codigo=ifnull(?,prod_codigo), prod_nombre=ifnull(?,prod_nombre), prod_stock=ifnull(?,prod_stock), prod_precio=ifnull(?,prod_precio), prod_activo=ifnull(?,prod_activo), prod_imagen=ifnull(?,prod_imagen) where prod_id=?',
            [prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen, id])

            if (result.affectedRows<=0){
                return res.status(404).json({message: "Producto no encontrado."})
            }

            //Solo para mostrar el producto despues del cambio
            const [fila]=await conmysql.query('select * from productos where prod_id=?',[id])        
            res.json(fila[0])
        
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }
}

//delete producto
export const deleteProductos= async(req, res)=>{
    try {
        const [result]=await conmysql.query('delete from productos where prod_id=?',[req.params.id])

        if(result.affectedRows<=0){
            return res.status(404).json({message: "Producto no encontrado"})
        }

        res.json({message: "Producto eliminado"})
    } catch (error) {
        return res.status(500).json({message: "Error en el servidor"});
    }

}

//agregar imagen al producto
export const patchImagenProducto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Debe enviar una imagen" })
        }
        const { id } = req.params
        const ruta = '/uploads/' + req.file.filename

        const [result] = await conmysql.query('update productos set prod_imagen=? where prod_id=?', [ruta, id])
        if (result.affectedRows <= 0) {
            return res.status(404).json({ message: "Producto no encontrado." })
        }
        const [fila] = await conmysql.query('select * from productos where prod_id=?', [id])
        res.json(fila[0])
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Error en el servidor" })
    }
}


