BEGIN;
ALTER TABLE citas ADD COLUMN IF NOT EXISTS duracion_reservada integer;
UPDATE citas c SET duracion_reservada=s.duracion_minutos FROM servicios s WHERE s.id=c.servicio_id AND c.duracion_reservada IS NULL;
ALTER TABLE citas ALTER COLUMN duracion_reservada SET NOT NULL;
ALTER TABLE citas DROP CONSTRAINT IF EXISTS citas_estado_check;
ALTER TABLE citas ADD CONSTRAINT citas_estado_check CHECK (estado IN ('Pendiente','Confirmada','Cancelada','Completada','Inasistencia'));
CREATE OR REPLACE FUNCTION proteger_reserva() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN SELECT duracion_minutos INTO NEW.duracion_reservada FROM servicios WHERE id=NEW.servicio_id; END IF;
 IF NEW.estado NOT IN ('Pendiente','Confirmada') THEN RETURN NEW; END IF;
 PERFORM pg_advisory_xact_lock(671204);
 IF EXISTS (SELECT 1 FROM citas c WHERE c.id<>NEW.id AND c.estado IN ('Pendiente','Confirmada') AND (c.paciente_id=NEW.paciente_id OR c.nutricionista_id=NEW.nutricionista_id) AND c.fecha_hora < NEW.fecha_hora+make_interval(mins=>NEW.duracion_reservada) AND NEW.fecha_hora < c.fecha_hora+make_interval(mins=>c.duracion_reservada)) THEN RAISE EXCEPTION 'Horario ocupado' USING ERRCODE='23505'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS proteger_reserva ON citas;
CREATE TRIGGER proteger_reserva BEFORE INSERT OR UPDATE OF fecha_hora,estado ON citas FOR EACH ROW EXECUTE FUNCTION proteger_reserva();
CREATE TABLE IF NOT EXISTS mensajes_contacto(id serial PRIMARY KEY,nombre varchar(120) NOT NULL,correo varchar(150) NOT NULL,mensaje text NOT NULL,fecha timestamp DEFAULT now());
COMMIT;
