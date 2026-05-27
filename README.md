# Nova Exam - CRUD de Usuarios y Permisos

Aplicacion web con backend Laravel, frontend React con Tailwind CSS y base de datos MySQL. Implementa registro, login con sesion, CRUD de usuarios, roles y permisos, y control de acceso por permisos.

## Requisitos

- Docker
- Docker Compose

## Ejecutar localmente

```bash
docker compose up --build
```

Servicios:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8001/api
- MySQL: localhost:3306

El contenedor del backend instala dependencias, genera `APP_KEY`, espera a MySQL y ejecuta migraciones con seeders automaticamente.

## Usuario inicial

```text
Email: admin@example.com
Password: password
Rol: admin
```

## Endpoints principales

- `POST /api/register`
- `POST /api/login`
- `POST /api/logout`
- `GET /api/me`
- `api/users`
- `api/roles`
- `api/permissions`

El frontend usa cookies de sesion y envia el token CSRF de Laravel antes de peticiones que modifican datos.

## Flujo de Git propuesto

- `master`: versiones liberadas.
- `develop`: desarrollo integrado.
- `feature/<nombre>`: nuevas funcionalidades.
- `release`: estabilizacion antes de liberar.

Flujo recomendado: crear funcionalidades desde `develop`, fusionarlas a `develop`, crear `release` cuando este lista la version y finalmente fusionar `release` en `master` y `develop`.
