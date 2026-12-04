# NutriVida — Backend

Examen Final Transversal (EFT)
Desarrollo Full Stack II — DSY1104
Duoc UC — Sección 003D
Forma D: Clínica Nutricional NutriVida

## Integrantes

- Matías Lazo Núñez
- Esteban Alonso Toloza Araneda
- Abraham Becerra Muñoz

## Descripción

API REST para la gestión de una clínica nutricional,
con autenticación, administración de usuarios,
servicios, planes, reservas y seguimiento clínico.

## Tecnologías

- Node.js y Express 5.
- PostgreSQL y Amazon RDS.
- Amazon EC2.
- JWT y bcryptjs.
- Swagger y OpenAPI.
- Git y GitHub.

## Funcionalidades

- Autenticación y autorización por roles.
- CRUD de usuarios, servicios, planes y categorías.
- Reserva, confirmación, cancelación y reprogramación de citas.
- Validación de disponibilidad y conflictos de horarios.
- Fichas clínicas y mediciones antropométricas.
- Planes alimentarios y seguimiento nutricional.
- Recordatorios, comprobantes y reportes.
- Persistencia de datos en PostgreSQL.

## Instalación

Clonar el repositorio:

    git clone https://github.com/abbecerra/NutriVida-Backend.git
    cd NutriVida-Backend
    npm ci

Crear el archivo de configuración:

    cp .env.example .env

Configurar las variables:

- PORT
- DB_HOST
- DB_PORT
- DB_NAME
- DB_USER
- DB_PASSWORD
- DB_SSL
- JWT_SECRET

Para una conexión local sin SSL, utilizar DB_SSL=false.
Para Amazon RDS, utilizar SSL y el certificado oficial
global-bundle.pem en la raíz del proyecto.

Crear la base de datos PostgreSQL e importar database.sql.
Aplicar las migraciones de la carpeta migrations en orden.

Para inicializar los usuarios base:

    node crearUsuariosIniciales.js

Iniciar el servidor:

    npm start

## Seguridad

Las contraseñas se protegen mediante hashes bcrypt.
Los tokens JWT tienen una vigencia de una hora.
Los endpoints privados verifican autenticación,
roles y estado activo del usuario.

Se utilizan consultas parametrizadas y restricciones
de base de datos para proteger la integridad de los registros.

No se incluyen credenciales reales en el repositorio.

## Documentación API

Swagger local:
http://localhost:3001/api-docs/

Swagger AWS:
http://54.243.53.206:3001/api-docs/

OpenAPI JSON:
http://54.243.53.206:3001/api-docs.json

Health Check:
http://54.243.53.206:3001/api/v1/health

## Repositorios

Backend:
https://github.com/abbecerra/NutriVida-Backend

Frontend:
https://github.com/abbecerra/NutriVida-Frontend

Repositorio de origen:
https://github.com/matias-nu/NutriVida.P2
