BEGIN;
CREATE TABLE IF NOT EXISTS categorias (id serial PRIMARY KEY, nombre varchar(100) UNIQUE NOT NULL, activo boolean NOT NULL DEFAULT true);
INSERT INTO categorias(nombre) VALUES ('Consultas'),('Planes nutricionales') ON CONFLICT DO NOTHING;
ALTER TABLE servicios ADD COLUMN IF NOT EXISTS categoria_id integer REFERENCES categorias(id);
ALTER TABLE planes_nutricionales ADD COLUMN IF NOT EXISTS categoria_id integer REFERENCES categorias(id);
UPDATE servicios SET categoria_id=(SELECT id FROM categorias WHERE nombre='Consultas') WHERE categoria_id IS NULL;
UPDATE planes_nutricionales SET categoria_id=(SELECT id FROM categorias WHERE nombre='Planes nutricionales') WHERE categoria_id IS NULL;
CREATE TABLE IF NOT EXISTS recordatorios (id serial PRIMARY KEY, cita_id integer REFERENCES citas(id), usuario_id integer REFERENCES usuarios(id), fecha_hora timestamp NOT NULL, leido boolean DEFAULT false, UNIQUE(cita_id,usuario_id,fecha_hora));
COMMIT;
