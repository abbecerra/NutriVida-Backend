const express = require('express');
const db = require('./db');
const { verificarToken } = require('./middleware/authMiddleware');

const router = express.Router();

router.use(verificarToken);

router.get('/', async (req, res) => {
    try {
        const { rows } = await db.query(`
            SELECT u.id,u.nombre,u.correo,u.telefono,r.nombre AS rol
            FROM usuarios u
            JOIN roles r ON r.id=u.rol_id
            WHERE u.id=$1
        `, [req.usuario.id]);

        res.json(rows[0]);
    } catch {
        res.status(500).json({ mensaje: 'Error al consultar perfil' });
    }
});

router.put('/', async (req, res) => {
    const { nombre, correo, telefono = '' } = req.body;

    if (typeof nombre !== 'string' ||
        nombre.trim().length < 3 || nombre.length > 120 ||
        typeof correo !== 'string' || correo.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
        typeof telefono !== 'string' ||
        !/^[+\d\s()-]{0,30}$/.test(telefono)) {
        return res.status(400).json({ mensaje: 'Datos inválidos' });
    }

    try {
        const { rows } = await db.query(`
            UPDATE usuarios
            SET nombre=$1,correo=$2,telefono=$3
            WHERE id=$4
            RETURNING id,nombre,correo,telefono
        `, [
            nombre.trim(),
            correo.trim().toLowerCase(),
            telefono.trim(),
            req.usuario.id
        ]);

        res.json({ ...rows[0], rol: req.usuario.rol });
    } catch (e) {
        res.status(e.code === '23505' ? 409 : 500).json({
            mensaje: e.code === '23505'
                ? 'Correo ya registrado'
                : 'Error al actualizar perfil'
        });
    }
});

module.exports = router;
