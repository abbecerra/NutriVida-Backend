const express = require('express');
const db = require('./db');
const {
    verificarToken,
    permitirRoles
} = require('./middleware/authMiddleware');

const router = express.Router();

router.use(verificarToken);
router.use(permitirRoles('Administrador','Nutricionista'));

router.get('/', async (req, res) => {
    try {
        const profesional = req.usuario.rol === 'Nutricionista';
        const valores = profesional ? [req.usuario.id] : [];
        const filtro = profesional
            ? 'WHERE c.nutricionista_id=$1'
            : '';

        const { rows: estados } = await db.query(`
            SELECT estado, COUNT(*)::int AS cantidad
            FROM citas c
            ${filtro}
            GROUP BY estado
            ORDER BY estado
        `, valores);

        const { rows: servicios } = await db.query(`
            SELECT s.nombre, COUNT(*)::int AS cantidad
            FROM citas c
            JOIN servicios s ON s.id=c.servicio_id
            ${filtro}
            GROUP BY s.nombre
            ORDER BY cantidad DESC
        `, valores);

        const { rows: nutricionistas } = await db.query(`
            SELECT u.nombre,
                   COUNT(*)::int AS total,
                   COUNT(*) FILTER (
                       WHERE c.estado='Completada'
                   )::int AS completadas,
                   COUNT(*) FILTER (
                       WHERE c.estado='Cancelada'
                   )::int AS canceladas
            FROM citas c
            JOIN usuarios u ON u.id=c.nutricionista_id
            ${filtro}
            GROUP BY u.id,u.nombre
            ORDER BY total DESC
        `, valores);

        res.json({ estados, servicios, nutricionistas });
    } catch (e) {
        res.status(500).json({
            mensaje: 'No se pudieron generar los reportes'
        });
    }
});

module.exports = router;
