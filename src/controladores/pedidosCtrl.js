import { conmysql } from "../bd.js"

const ESTADOS = ['PENDIENTE', 'APROBADO', 'ENTREGADO', 'ANULADO']

//responde el error según su tipo
const responderError = (res, error) => {
    console.log(error)
    if (error.status) {
        return res.status(error.status).json({ message: error.message })
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ message: "El cliente o el usuario no existe" })
    }
    return res.status(500).json({ message: "Error en el servidor" })
}

//consulta pedidos con su detalle anidado (todos, o uno si llega el id)
const consultarPedidos = async (id) => {
    const filtro = id ? 'where p.ped_id=?' : ''
    const [pedidos] = await conmysql.query(
        `select p.ped_id, p.ped_numero, p.cli_id, c.cli_nombre, p.usr_id, p.ped_fecha, p.ped_estado, p.ped_observacion
         from pedidos p inner join clientes c on p.cli_id=c.cli_id ${filtro} order by p.ped_id`,
        id ? [id] : [])

    const [detalles] = await conmysql.query(
        `select d.det_id, d.ped_id, d.prod_id, pr.prod_codigo, pr.prod_nombre, d.det_cantidad, d.det_precio, d.det_subtotal
         from pedidos_detalle d inner join productos pr on d.prod_id=pr.prod_id order by d.det_id`)

    //a cada pedido se le agregan sus líneas de detalle y el total
    for (const p of pedidos) {
        p.detalle = detalles.filter(d => d.ped_id === p.ped_id)
        p.total = p.detalle.reduce((suma, d) => suma + Number(d.det_subtotal), 0)
    }
    return pedidos
}

//guarda las líneas del detalle y descuenta el stock; si algo no cumple, lanza error
const guardarDetalle = async (conn, idPedido, detalle) => {
    for (const item of detalle) {
        const { prod_id, det_cantidad } = item
        if (!prod_id || !Number.isInteger(det_cantidad) || det_cantidad <= 0) {
            throw Object.assign(new Error("Cada producto necesita prod_id y una det_cantidad entera mayor a 0"), { status: 400 })
        }

        //el precio sale de la tabla productos
        const [prod] = await conn.query('select prod_precio from productos where prod_id=? and prod_activo=1', [prod_id])
        if (prod.length === 0) {
            throw Object.assign(new Error(`El producto ${prod_id} no existe o está inactivo`), { status: 400 })
        }

        //descuenta el stock solo si alcanza
        const [stock] = await conn.query(
            'update productos set prod_stock=prod_stock-? where prod_id=? and prod_stock>=?',
            [det_cantidad, prod_id, det_cantidad])
        if (stock.affectedRows <= 0) {
            throw Object.assign(new Error(`Stock insuficiente para el producto ${prod_id}`), { status: 400 })
        }

        await conn.query(
            'insert into pedidos_detalle (ped_id, prod_id, det_cantidad, det_precio) values (?,?,?,?)',
            [idPedido, prod_id, det_cantidad, prod[0].prod_precio])
    }
}

//listar todos los pedidos con su detalle
export const getPedidos = async (req, res) => {
    try {
        const data = await consultarPedidos()
        res.json({ total: data.length, data })
    } catch (error) {
        return responderError(res, error)
    }
}

//buscar un pedido por id
export const getPedidosXid = async (req, res) => {
    try {
        const data = await consultarPedidos(req.params.id)
        res.json({ total: data.length, data })
    } catch (error) {
        return responderError(res, error)
    }
}

//registrar pedido con su detalle, dentro de una transacción
export const postPedidos = async (req, res) => {
    const { ped_numero, cli_id, ped_observacion, detalle } = req.body || {}
    //el usuario que registra el pedido sale del token (o del body, como en las pruebas de Postman)
    const usr_id = req.usuario?.usr_id || req.body?.usr_id

    //validaciones antes de abrir la transacción
    if (!cli_id || !usr_id || !Array.isArray(detalle) || detalle.length === 0) {
        return res.status(400).json({ message: "Envíe cli_id, usr_id y al menos un producto en detalle" })
    }

    const conn = await conmysql.getConnection()
    try {
        await conn.beginTransaction()   //begin

        //número de pedido automático si no se envía
        const [[{ siguiente }]] = await conn.query('select ifnull(max(ped_id),0)+1 as siguiente from pedidos')
        const numero = ped_numero || `PED-${new Date().getFullYear()}-${String(siguiente).padStart(4, '0')}`

        const [pedido] = await conn.query(
            'insert into pedidos (ped_numero, cli_id, usr_id, ped_observacion) values (?,?,?,?)',
            [numero, cli_id, usr_id, ped_observacion || null])
        const idPedido = pedido.insertId

        await guardarDetalle(conn, idPedido, detalle)

        await conn.commit()   //commit: todo salió bien

        const [pedidoCreado] = await consultarPedidos(idPedido)
        res.json({ message: "Pedido registrado", id: idPedido, pedido: pedidoCreado })

    } catch (error) {
        await conn.rollback()   //rollback: no se guarda nada
        return responderError(res, error)
    } finally {
        conn.release()
    }
}

//modificar solo el estado y la observación del pedido
export const patchPedidos = async (req, res) => {
    try {
        const { id } = req.params
        const { ped_estado, ped_observacion } = req.body || {}

        if (ped_estado && !ESTADOS.includes(ped_estado)) {
            return res.status(400).json({ message: `Estado no válido. Use: ${ESTADOS.join(', ')}` })
        }

        const [result] = await conmysql.query(
            'update pedidos set ped_estado=ifnull(?,ped_estado), ped_observacion=ifnull(?,ped_observacion) where ped_id=?',
            [ped_estado || null, ped_observacion || null, id])

        if (result.affectedRows <= 0) {
            return res.status(404).json({ message: "Pedido no encontrado." })
        }

        const [pedido] = await consultarPedidos(id)
        res.json(pedido)
    } catch (error) {
        return responderError(res, error)
    }
}

//modificar el pedido completo (cabecera y detalle), en una transacción
export const putPedidos = async (req, res) => {
    const { id } = req.params
    const { cli_id, usr_id, ped_estado, ped_observacion, detalle } = req.body || {}

    if (!cli_id || !usr_id || !Array.isArray(detalle) || detalle.length === 0) {
        return res.status(400).json({ message: "Envíe cli_id, usr_id y al menos un producto en detalle" })
    }
    if (ped_estado && !ESTADOS.includes(ped_estado)) {
        return res.status(400).json({ message: `Estado no válido. Use: ${ESTADOS.join(', ')}` })
    }

    const conn = await conmysql.getConnection()
    try {
        await conn.beginTransaction()

        const [existe] = await conn.query('select ped_id from pedidos where ped_id=? for update', [id])
        if (existe.length === 0) {
            throw Object.assign(new Error("Pedido no encontrado."), { status: 404 })
        }

        //se devuelve el stock de las líneas anteriores y se borran
        const [anteriores] = await conn.query('select prod_id, det_cantidad from pedidos_detalle where ped_id=?', [id])
        for (const l of anteriores) {
            await conn.query('update productos set prod_stock=prod_stock+? where prod_id=?', [l.det_cantidad, l.prod_id])
        }
        await conn.query('delete from pedidos_detalle where ped_id=?', [id])

        await conn.query(
            'update pedidos set cli_id=?, usr_id=?, ped_estado=ifnull(?,ped_estado), ped_observacion=? where ped_id=?',
            [cli_id, usr_id, ped_estado || null, ped_observacion || null, id])

        //se guardan las líneas nuevas, con su descuento de stock
        await guardarDetalle(conn, id, detalle)

        await conn.commit()

        const [pedido] = await consultarPedidos(id)
        res.json(pedido)
    } catch (error) {
        await conn.rollback()
        return responderError(res, error)
    } finally {
        conn.release()
    }
}

//eliminar pedido: devuelve el stock y borra, en una transacción
export const deletePedidos = async (req, res) => {
    const conn = await conmysql.getConnection()
    try {
        await conn.beginTransaction()

        const [lineas] = await conn.query('select prod_id, det_cantidad from pedidos_detalle where ped_id=?', [req.params.id])
        for (const l of lineas) {
            await conn.query('update productos set prod_stock=prod_stock+? where prod_id=?', [l.det_cantidad, l.prod_id])
        }

        //el detalle se borra solo (on delete cascade)
        const [result] = await conn.query('delete from pedidos where ped_id=?', [req.params.id])
        if (result.affectedRows <= 0) {
            await conn.rollback()
            return res.status(404).json({ message: "Pedido no encontrado" })
        }

        await conn.commit()
        res.json({ message: "Pedido eliminado" })
    } catch (error) {
        await conn.rollback()
        return responderError(res, error)
    } finally {
        conn.release()
    }
}