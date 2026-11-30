BEGIN;

CREATE TABLE IF NOT EXISTS fichas_clinicas (
    id SERIAL PRIMARY KEY,
    paciente_id INTEGER NOT NULL REFERENCES usuarios(id),
    nutricionista_id INTEGER NOT NULL REFERENCES usuarios(id),
    antecedentes TEXT NOT NULL DEFAULT '',
    alergias TEXT NOT NULL DEFAULT '',
    diagnostico TEXT NOT NULL DEFAULT '',
    objetivo TEXT NOT NULL DEFAULT '',
    observaciones TEXT NOT NULL DEFAULT '',
    fecha_actualizacion TIMESTAMP DEFAULT NOW(),
    UNIQUE (paciente_id, nutricionista_id)
);

CREATE TABLE IF NOT EXISTS mediciones (
    id SERIAL PRIMARY KEY,
    ficha_id INTEGER NOT NULL REFERENCES fichas_clinicas(id),
    peso NUMERIC(6,2) NOT NULL CHECK (peso > 0 AND peso <= 500),
    altura NUMERIC(5,2) NOT NULL CHECK (altura > 0 AND altura <= 250),
    cintura NUMERIC(6,2) NOT NULL CHECK (cintura > 0 AND cintura <= 350),
    fecha TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS planes_alimentarios (
    id SERIAL PRIMARY KEY,
    ficha_id INTEGER NOT NULL REFERENCES fichas_clinicas(id),
    titulo VARCHAR(150) NOT NULL,
    desayuno TEXT NOT NULL,
    almuerzo TEXT NOT NULL,
    once TEXT NOT NULL,
    cena TEXT NOT NULL,
    recomendaciones TEXT NOT NULL DEFAULT '',
    fecha_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_termino DATE NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (fecha_termino >= fecha_inicio)
);

CREATE INDEX IF NOT EXISTS idx_mediciones_ficha
ON mediciones(ficha_id);

CREATE INDEX IF NOT EXISTS idx_planes_ficha
ON planes_alimentarios(ficha_id);

ALTER TABLE usuarios
ADD COLUMN IF NOT EXISTS telefono VARCHAR(30);

COMMIT;
