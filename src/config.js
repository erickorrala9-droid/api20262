import { config } from "dotenv";
config ();

export const BD_HOST=process.env.BD_HOST || 'localhost'
export const BD_DATABASE=process.env.BD_DATABASE || 'base20262'
export const BD_USER=process.env.BD_USER || 'root'
export const BD_PASSWORD=process.env.BD_PASSWORD || ''
export const BD_PORT=Number(process.env.BD_PORT)  || 3306
export const PORT=Number(process.env.PORT) || 3000

export const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_2026'


export const BD_SSL=process.env.BD_SSL==='true'