# Reparto del backend

Cada quien es dueño de sus archivos, así nadie choca con nadie en git. Cada persona hace mínimo 5 commits.

| Quién | Archivos | Commits |
|---|---|---|
| Emiliano | `server/index.js`, `server/db.js`, `server/middlewares/*`, `client/src/store.jsx`, deploy | base primero, integración al final |
| Compañero 1 | `usuarios`: model, controller, routes, data | 6 |
| Compañero 2 | `proyectos` y `estados`: model, controller, routes, data | 6 |
| Compañero 3 | `tareas`: model, controller, routes, data | 6 |

**Orden:** Emiliano sube la base (paso 0). Después los 3 trabajan en paralelo, cada uno en su branch, y cuando terminan hacen push y abren el PR a `main` ellos mismos (Claude no). Al final Emiliano conecta el frontend.

## Paso 0 (Emiliano, antes que nadie)

- `db.js` conecta a MongoDB.
- `index.js` monta los 4 routers en `/api/usuarios`, `/api/proyectos`, `/api/estados` y `/api/tareas`.
- Los middlewares `validarId` y `noEncontrado` quedan listos.
- Cada `routes/*.js` exporta un `express.Router()` vacío, para que nadie más tenga que tocar `index.js`.

## Convenciones (todos)

- **Commits:** sin `Co-Authored-By: Claude` ni ninguna otra mención a Claude o IA en el mensaje. El autor es solo quien hace el commit.
- **Push:** Claude nunca hace push ni abre PRs. Eso lo hace cada quien a mano, cuando ya revisó sus commits.
- CommonJS (`require` / `module.exports`), Express 5 y mongoose. Sin librerías extra, salvo `bcryptjs` en usuarios.
- El modelo va en `models/<Nombre>.js`, con `{ timestamps: true }` y validaciones en el esquema (`required`, `enum`, `min`, `unique`, `trim`).
- El controller exporta funciones `async (req, res)`. El router solo conecta las rutas con el controller y usa `validarId` en las rutas con `/:id`.
- Respuestas:
  - `201` al crear.
  - `404` si el id no existe.
  - `400` si mongoose lanza `ValidationError` o `CastError`, con `{ error: mensaje }`.
  - `500` para cualquier otro error.
- `GET /` acepta filtros por query string y además `?sort=campo` y `?select=campo1,campo2`.
- `POST /bulk` recibe un arreglo y usa `insertMany`. `data/<coleccion>.json` trae de 8 a 10 documentos de ejemplo, con los nombres de campo del modelo.
- Para probar, corre `cd server && npm i && npm start` y prueba con Thunder Client o Postman.

---

## Prompt · Compañero 1 (usuarios)

```
Estoy en el repo TaskFlow (Express + MongoDB). Lee EQUIPO.md, sección "Convenciones", y respétala. Solo toca estos archivos: server/models/Usuario.js, server/controllers/usuarios.js, server/routes/usuarios.js, server/data/usuarios.json y server/package.json (solo para agregar bcryptjs).

Colección usuarios: nombre (String, requerido), email (String, requerido, único, minúsculas), passwordHash (String, requerido; nunca se devuelve en las respuestas), rol ("admin" | "miembro", por defecto "miembro").

Hazlo en estos pasos. Al terminar cada paso, haz un commit con el mensaje indicado y detente para que yo revise. Los commits van sin Co-Authored-By ni ninguna mención a Claude: el mensaje es exactamente el indicado. Nunca hagas push ni abras PRs; eso lo hago yo.
1. Modelo Usuario con sus validaciones y el índice único en email. Commit: "feat(usuarios): modelo"
2. data/usuarios.json con 8 usuarios. Las contraseñas van en texto plano en el campo "password"; el bulk las hashea. Commit: "feat(usuarios): datos de ejemplo"
3. GET / con filtros ?rol= y ?q= (busca en nombre o email), más sort y select. GET /:id. Commit: "feat(usuarios): consultas"
4. POST / (recibe password, guarda passwordHash con bcryptjs) y POST /bulk. Commit: "feat(usuarios): alta y bulk"
5. PUT /:id (si viene password, se vuelve a hashear) y DELETE /:id. Commit: "feat(usuarios): editar y eliminar"
6. POST /login con { email, password }: responde 200 con el usuario sin passwordHash, o 401 si no coincide. Commit: "feat(usuarios): login"
```

## Prompt · Compañero 2 (proyectos y estados)

```
Estoy en el repo TaskFlow (Express + MongoDB). Lee EQUIPO.md, sección "Convenciones", y respétala. Solo toca estos archivos: server/models/Proyecto.js, server/models/Estado.js, server/controllers/proyectos.js, server/controllers/estados.js, server/routes/proyectos.js, server/routes/estados.js, server/data/proyectos.json y server/data/estados.json.

Colección proyectos: nombre (String, requerido), descripcion (String), duenoId (ObjectId, ref "Usuario", requerido), miembros ([ObjectId], ref "Usuario"), fechaEntrega (Date).
Colección estados: nombre (String, requerido), orden (Number, requerido, min 0), color (String, formato #rrggbb), esFinal (Boolean, por defecto false).

Hazlo en estos pasos. Al terminar cada paso, haz un commit con el mensaje indicado y detente para que yo revise. Los commits van sin Co-Authored-By ni ninguna mención a Claude: el mensaje es exactamente el indicado. Nunca hagas push ni abras PRs; eso lo hago yo.
1. Modelos Proyecto y Estado con sus validaciones. Commit: "feat(proyectos,estados): modelos"
2. data/proyectos.json (4 proyectos) y data/estados.json (Por hacer, En progreso, En revisión, Hecho). Commit: "feat(proyectos,estados): datos de ejemplo"
3. Estados completo: GET / ordenado por "orden" por defecto, GET /:id, POST /, POST /bulk, PUT /:id y DELETE /:id. Commit: "feat(estados): CRUD"
4. Proyectos GET / con filtros ?miembro=<id> y ?q= (busca en nombre), más sort y select. Usa populate de duenoId y miembros (solo nombre y email). GET /:id. Commit: "feat(proyectos): consultas"
5. Proyectos POST / y POST /bulk. Commit: "feat(proyectos): alta y bulk"
6. Proyectos PUT /:id y DELETE /:id. Commit: "feat(proyectos): editar y eliminar"
```

## Prompt · Compañero 3 (tareas)

```
Estoy en el repo TaskFlow (Express + MongoDB). Lee EQUIPO.md, sección "Convenciones", y respétala. Solo toca estos archivos: server/models/Tarea.js, server/controllers/tareas.js, server/routes/tareas.js y server/data/tareas.json.

Colección tareas: titulo (String, requerido), descripcion (String), proyectoId (ObjectId, ref "Proyecto", requerido), estadoId (ObjectId, ref "Estado", requerido), asignadoA (ObjectId, ref "Usuario"), prioridad ("alta" | "media" | "baja", por defecto "media"), fechaLimite (Date), horas (Number, min 0), orden (Number, por defecto 0). Índice compuesto { proyectoId: 1, estadoId: 1, orden: 1 }.

Hazlo en estos pasos. Al terminar cada paso, haz un commit con el mensaje indicado y detente para que yo revise. Los commits van sin Co-Authored-By ni ninguna mención a Claude: el mensaje es exactamente el indicado. Nunca hagas push ni abras PRs; eso lo hago yo.
1. Modelo Tarea con sus validaciones y el índice. Commit: "feat(tareas): modelo"
2. data/tareas.json con 10 tareas. Usa ids de ejemplo válidos (24 caracteres hexadecimales) y avísame que hay que reemplazarlos por los reales después del bulk de proyectos, estados y usuarios. Commit: "feat(tareas): datos de ejemplo"
3. GET / con filtros ?proyecto=, ?estado=, ?asignado=, ?prioridad= y ?q= (busca en titulo), más sort y select. Usa populate de estadoId (nombre) y asignadoA (nombre). GET /:id. Commit: "feat(tareas): consultas"
4. POST / y POST /bulk. Commit: "feat(tareas): alta y bulk"
5. PUT /:id y DELETE /:id. Commit: "feat(tareas): editar y eliminar"
6. PATCH /:id/mover con { estadoId, orden }: hace updateOne con $set, valida que estadoId sea un ObjectId válido y regresa la tarea actualizada. Commit: "feat(tareas): mover entre estados"
```
