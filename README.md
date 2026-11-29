# NutriVida — Backend (Node.js + Express + PostgreSQL)

API REST del sistema NutriVida, proyecto de Desarrollo Full Stack 2 (Duoc UC).

## Equipo
- Matías Lazo Núñez
- Esteban Alonso Toloza Araneda
- Abraham Becerra Muñoz

## Enlaces del proyecto
- Swagger UI: http://54.243.53.206:3001/api-docs/
- OpenAPI JSON: http://54.243.53.206:3001/api-docs.json
- Health Check: http://54.243.53.206:3001/api/v1/health
- Repositorio Backend: https://github.com/abbecerra/NutriVida-Backend
- Repositorio Frontend: https://github.com/abbecerra/NutriVida-Frontend

## Decisiones técnicas
- Express 5 para rutas REST y respuestas JSON.
- PostgreSQL con `pg.Pool` y consultas parametrizadas para prevenir inyección SQL.
- Conexión segura a Amazon RDS mediante certificado CA `global-bundle.pem`.
- Autenticación JWT (vigencia de 1 hora), encriptación de contraseñas con bcryptjs (factor 12), middleware de validación de roles (Administrador, Nutricionista, Paciente) y verificación de estado activo.
- Baja lógica de usuarios, servicios y planes mediante `activo = FALSE`.
- Documentación interactiva con Swagger UI y especificación OpenAPI definida en `swagger.js`.

## Variables de entorno requeridas
Crear un archivo `.env` en la raíz del proyecto con las siguientes variables:
- `PORT` (opcional, predeterminado `3001`)
- `DB_HOST`
- `DB_PORT` (predeterminado `5432`)
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`

Además, `db.js` requiere el certificado `global-bundle.pem` en la raíz de `NutriVida-Backend` para la conexión SSL con Amazon RDS.

## Base de datos (`database.sql`)
El script completo de creación de tablas, restricciones, índices únicos y carga de datos iniciales se encuentra en el archivo `database.sql` en la raíz de este repositorio:
- `roles` (`id`, `nombre`) -> catálogo de roles (Administrador, Nutricionista, Paciente).
- `usuarios` (`id`, `nombre`, `correo`, `password_hash`, `rol_id`, `activo`, `fecha_registro`) -> usuarios del sistema.
- `servicios` (`id`, `nombre`, `descripcion`, `precio`, `duracion_minutos`, `activo`) -> servicios nutricionales.
- `planes_nutricionales` (`id`, `nombre`, `descripcion`, `precio`, `duracion_dias`, `activo`) -> catálogo de planes.
- `citas` (`id`, `paciente_id`, `nutricionista_id`, `servicio_id`, `fecha_hora`, `estado`, `observaciones`, `fecha_creacion`) -> reservas agendadas, con índice único `uq_citas_nutricionista_fecha_hora` para evitar doble reserva del mismo profesional en el mismo bloque horario.

Para inicializar usuarios base (Administrador y Nutricionista) desde consola, ejecutar:

```bash
node crearUsuariosIniciales.js
