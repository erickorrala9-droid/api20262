import { createPool } from "mysql2/promise";
import { BD_HOST, BD_DATABASE, BD_USER, BD_PASSWORD, BD_PORT, BD_SSL } from './config.js';

const opciones = {
    host: BD_HOST,
    database: BD_DATABASE,
    user: BD_USER,
    password: BD_PASSWORD,
    port: BD_PORT
}

//en el servidor la conexión necesita SSL
if (BD_SSL) {
    opciones.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true }
}

export const conmysql = createPool(opciones)