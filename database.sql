-- Script de creación de base de datos y tablas para NutriVida 

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol_id INTEGER NOT NULL REFERENCES roles(id),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_registro TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS servicios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  descripcion TEXT NOT NULL,
  precio INTEGER NOT NULL CHECK (precio >= 0),
  duracion_minutos INTEGER NOT NULL CHECK (duracion_minutos > 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS planes_nutricionales (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  descripcion TEXT NOT NULL,
  precio INTEGER NOT NULL CHECK (precio >= 0),
  duracion_dias INTEGER NOT NULL CHECK (duracion_dias > 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS citas (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL REFERENCES usuarios(id),
  nutricionista_id INTEGER NOT NULL REFERENCES usuarios(id),
  servicio_id INTEGER NOT NULL REFERENCES servicios(id),
  fecha_hora TIMESTAMP NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
    CHECK (estado IN ('Pendiente', 'Confirmada', 'Cancelada', 'Completada')),
  observaciones TEXT,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Evita doble reserva del mismo nutricionista a la misma fecha y hora 
CREATE UNIQUE INDEX IF NOT EXISTS uq_citas_nutricionista_fecha_hora
  ON citas (nutricionista_id, fecha_hora)
  WHERE estado <> 'Cancelada';

-- Roles base
INSERT INTO roles (nombre)
VALUES ('Administrador'), ('Nutricionista'), ('Paciente')
ON CONFLICT (nombre) DO NOTHING;

-- Servicios iniciales
INSERT INTO servicios (nombre, descripcion, precio, duracion_minutos, activo)
SELECT v.nombre, v.descripcion, v.precio, v.duracion, TRUE
FROM (VALUES
  ('Evaluación nutricional inicial',
   'Evaluación de hábitos alimentarios y objetivos personales.',
   25000, 60),
  ('Control nutricional',
   'Seguimiento y ajustes del plan alimentario.',
   18000, 30),
  ('Nutrición deportiva',
   'Asesoría nutricional para actividad física y rendimiento.',
   30000, 60),
  ('Educación alimentaria',
   'Orientación para desarrollar hábitos saludables.',
   20000, 45)
) AS v(nombre, descripcion, precio, duracion)
WHERE NOT EXISTS (
  SELECT 1 FROM servicios s WHERE s.nombre = v.nombre
);

-- Planes nutricionales iniciales
INSERT INTO planes_nutricionales (nombre, descripcion, precio, duracion_dias, activo)
SELECT v.nombre, v.descripcion, v.precio, v.dias, TRUE
FROM (VALUES
  ('Plan nutricional mensual',
   'Seguimiento nutricional durante 30 días.',
   45000, 30),
  ('Plan de alimentación saludable',
   'Programa de hábitos alimentarios durante 60 días.',
   75000, 60),
  ('Plan nutricional deportivo',
   'Programa nutricional para objetivos deportivos.',
   90000, 90)
) AS v(nombre, descripcion, precio, dias)
WHERE NOT EXISTS (
  SELECT 1 FROM planes_nutricionales p WHERE p.nombre = v.nombre
); 