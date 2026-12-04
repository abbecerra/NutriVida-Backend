const express = require('express');
const db = require('./db');

const router = express.Router();
const HORAS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'];

router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT u.id, u.nombre, u.correo
      FROM usuarios u JOIN roles r ON r.id=u.rol_id
      WHERE r.nombre='Nutricionista' AND u.activo=TRUE
      ORDER BY u.nombre
    `);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ mensaje: 'Error al obtener nutricionistas' });
  }
});

router.get('/:id/horarios', async (req, res) => {
  const { fecha } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '') ||
      Number.isNaN(Date.parse(`${fecha}T12:00:00Z`))) {
    return res.status(400).json({ mensaje: 'Fecha inválida' });
  }
  try {
    const profesional = await db.query(`
      SELECT u.id FROM usuarios u
      JOIN roles r ON r.id=u.rol_id
      WHERE u.id=$1 AND u.activo=TRUE AND r.nombre='Nutricionista'
    `, [req.params.id]);
    if (!profesional.rowCount) return res.status(404).json({ mensaje: 'Nutricionista no encontrado' });

    const servicio = Number(req.query.servicio_id || 0);
    const {rows: dur} = await db.query('SELECT duracion_minutos FROM servicios WHERE id=$1 AND activo', [servicio]);
    if(servicio && !dur.length) return res.status(400).json({mensaje:'Servicio inválido'});
    const {rows} = await db.query(`SELECT h AS hora FROM unnest($3::text[]) h
      WHERE ($2 || 'T' || h)::timestamp > NOW() AT TIME ZONE 'America/Santiago'
      AND NOT EXISTS (SELECT 1 FROM citas c WHERE c.nutricionista_id=$1 AND c.estado IN ('Pendiente','Confirmada')
      AND c.fecha_hora < ($2 || 'T' || h)::timestamp + make_interval(mins=>$4)
      AND ($2 || 'T' || h)::timestamp < c.fecha_hora+make_interval(mins=>c.duracion_reservada))`,[req.params.id,fecha,HORAS,dur[0]?.duracion_minutos || 60]);
    res.json({fecha,nutricionista_id:Number(req.params.id),horarios:rows.map(r=>r.hora)});
  } catch (e) {
    res.status(400).json({ mensaje: 'No se pudieron obtener horarios' });
  }
});

module.exports = router;
