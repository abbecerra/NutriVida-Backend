BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS uq_citas_paciente_fecha
ON citas (paciente_id, fecha_hora)
WHERE estado <> 'Cancelada';

COMMIT;
