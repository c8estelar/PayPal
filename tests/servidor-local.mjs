import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { Low, Memory } from "lowdb";
import { createApp } from "../node_modules/json-server/lib/app.js";

// Servidor de pruebas: datos ficticios en memoria; nunca usa Railway ni db.json.
const raiz = fileURLToPath(new URL("../", import.meta.url));
const db = new Low(new Memory(), {
    usuarios: [{ id: "u1", nombre: "Usuario de prueba" }, { id: "u2", nombre: "Destinatario de prueba" }],
    cuentas: [
        { id: "a", usuarioId: "u1", tipo: "ahorros", numeroCuenta: 1001, estado: "activa", moneda: "COP", saldo: 100000 },
        { id: "b", usuarioId: "u1", tipo: "corriente", numeroCuenta: 1002, estado: "activa", moneda: "COP", saldo: 20000 },
        { id: "c", usuarioId: "u2", tipo: "ahorros", numeroCuenta: 2001, estado: "activa", moneda: "COP", saldo: 5000 },
        { id: "d", usuarioId: "u2", tipo: "corriente", numeroCuenta: 2002, estado: "bloqueada", moneda: "COP", saldo: 1000 },
    ],
    transacciones: [],
    bolsillos: [],
});
const api = createApp(db).listen(4312, "127.0.0.1");
const tipos = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg" };
const web = createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1:4310");
    res.setHeader("Cache-Control", "no-store");
    if (url.pathname === "/__iniciar") {
        const usuario = url.searchParams.get("usuario") === "u2" ? "u2" : "u1";
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(`<script>sessionStorage.setItem('currentSession', JSON.stringify({id:'${usuario}',name:'Usuario de prueba'}));location.replace('/cuenta.html?tipo=ahorros')</script>`);
        return;
    }
    if (url.pathname === "/__estado") {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(db.data));
        return;
    }
    const ruta = resolve(raiz, `.${decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname)}`);
    if (!ruta.startsWith(resolve(raiz) + sep) || ruta.includes(`${sep}.git${sep}`)) {
        res.writeHead(403).end();
        return;
    }
    try {
        let contenido = await readFile(ruta);
        if (url.pathname === "/assets/js/config.js") {
            contenido = contenido.toString().replace(/export const API_URL = [^\r\n]+/, 'export const API_URL = "http://127.0.0.1:4312"');
        }
        res.setHeader("Content-Type", `${tipos[extname(ruta)] ?? "application/octet-stream"}; charset=utf-8`);
        res.end(contenido);
    } catch {
        res.writeHead(404).end();
    }
}).listen(4310, "127.0.0.1", () => {
    console.log("Pruebas locales: http://127.0.0.1:4310/__iniciar");
    console.log("Receptor: http://127.0.0.1:4310/__iniciar?usuario=u2");
    console.log("Cuenta externa: ahorros 2001. Reinicia el servidor para restaurar los datos.");
});
process.on("SIGINT", () => {
    api.close();
    web.close();
    process.exit();
});
