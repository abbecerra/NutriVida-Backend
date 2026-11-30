const express = require('express');
const db = require('./db');
const {
    verificarToken,
    permitirRoles
} = require('./middleware/authMiddleware');

const router = express.Router();

router.use(verificarToken);
router.use(permitirRoles('Nutricionista', 'Paciente'));

function manejarError(res, e) {
    console.error('Error clínico:', e.code || 'interno');
    return res.status(500).json({
        mensaje: 'No se pudo completar la operación'
    });
}

async function autorizado(req, pacienteId) {
    if (req.usuario.rol === 'Paciente') {
        return Number(req.usuario.id) === Number(pacienteId);
    }

    const { rowCount } = await db.query(`
        SELECT 1 FROM citas
        WHERE paciente_id=$1
          AND nutricionista_id=$2
          AND estado IN ('Confirmada','Completada')
        LIMIT 1
    `, [pacienteId, req.usuario.id]);

    return rowCount > 0;
}

async function fichaPropia(req, fichaId) {
    const { rows } = await db.query(`
        SELECT * FROM fichas_clinicas
        WHERE id=$1 AND nutricionista_id=$2
    `, [fichaId, req.usuario.id]);

    if (!rows.length) return null;

    return await autorizado(req, rows[0].paciente_id)
        ? rows[0] : null;
}

router.get('/pacientes', permitirRoles('Nutricionista'), async (req, res) => {
    try {
        const { rows } = await db.query(`
            SELECT DISTINCT u.id, u.nombre, u.correo
            FROM usuarios u
            JOIN citas c ON c.paciente_id=u.id
            WHERE c.nutricionista_id=$1
              AND c.estado IN ('Confirmada','Completada')
            ORDER BY u.nombre
        `, [req.usuario.id]);

        res.json(rows);
    } catch (e) {
        manejarError(res, e);
    }
});

router.get('/pacientes/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'ID inválido' });
        }

        if (!await autorizado(req, id)) {
            return res.status(403).json({ mensaje: 'Sin permisos' });
        }

        const valores = [id];
        let filtro = 'f.paciente_id=$1';

        if (req.usuario.rol === 'Nutricionista') {
            valores.push(req.usuario.id);
            filtro += ' AND f.nutricionista_id=$2';
        }

        const { rows: fichas } = await db.query(`
            SELECT f.*, u.nombre AS nutricionista_nombre
            FROM fichas_clinicas f
            JOIN usuarios u ON u.id=f.nutricionista_id
            WHERE ${filtro}
        `, valores);

        const ids = fichas.map(f => f.id);

        const { rows: mediciones } = await db.query(`
            SELECT *,
                ROUND(peso / POWER(altura / 100, 2), 2) AS imc
            FROM mediciones
            WHERE ficha_id=ANY($1::int[])
            ORDER BY fecha
        `, [ids]);

        const { rows: planes } = await db.query(`
            SELECT * FROM planes_alimentarios
            WHERE ficha_id=ANY($1::int[])
            ORDER BY fecha_inicio DESC
        `, [ids]);

        res.json({ fichas, mediciones, planes });
    } catch (e) {
        manejarError(res, e);
    }
});

router.put('/pacientes/:id/ficha',
    permitirRoles('Nutricionista'), async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'ID inválido' });
        }

        if (!await autorizado(req, id)) {
            return res.status(403).json({ mensaje: 'Sin permisos' });
        }

        const campos = [
            'antecedentes', 'alergias', 'diagnostico',
            'objetivo', 'observaciones'
        ];

        const valores = campos.map(c => req.body[c] ?? '');

        if (valores.some(v =>
            typeof v !== 'string' || v.length > 5000
        )) {
            return res.status(400).json({ mensaje: 'Datos inválidos' });
        }

        const { rows } = await db.query(`
            INSERT INTO fichas_clinicas
                (paciente_id, nutricionista_id, antecedentes,
                 alergias, diagnostico, objetivo, observaciones)
            VALUES ($1,$2,$3,$4,$5,$6,$7)
            ON CONFLICT (paciente_id, nutricionista_id)
            DO UPDATE SET
                antecedentes=EXCLUDED.antecedentes,
                alergias=EXCLUDED.alergias,
                diagnostico=EXCLUDED.diagnostico,
                objetivo=EXCLUDED.objetivo,
                observaciones=EXCLUDED.observaciones,
                fecha_actualizacion=NOW()
            RETURNING *
        `, [id, req.usuario.id, ...valores]);

        res.json(rows[0]);
    } catch (e) {
        manejarError(res, e);
    }
});

router.post('/fichas/:id/mediciones',
    permitirRoles('Nutricionista'), async (req, res) => {
    try {
        const ficha = await fichaPropia(req, req.params.id);

        if (!ficha) {
            return res.status(403).json({ mensaje: 'Sin permisos' });
        }

        const peso = Number(req.body.peso);
        const altura = Number(req.body.altura);
        const cintura = Number(req.body.cintura);

        if (![peso, altura, cintura].every(Number.isFinite) ||
            peso <= 0 || peso > 500 ||
            altura <= 0 || altura > 250 ||
            cintura <= 0 || cintura > 350) {
            return res.status(400).json({ mensaje: 'Mediciones inválidas' });
        }

        const { rows } = await db.query(`
            INSERT INTO mediciones (ficha_id,peso,altura,cintura)
            VALUES ($1,$2,$3,$4)
            RETURNING *
        `, [ficha.id, peso, altura, cintura]);

        res.status(201).json(rows[0]);
    } catch (e) {
        manejarError(res, e);
    }
});

router.post('/fichas/:id/planes',
    permitirRoles('Nutricionista'), async (req, res) => {
    try {
        const ficha = await fichaPropia(req, req.params.id);

        if (!ficha) {
            return res.status(403).json({ mensaje: 'Sin permisos' });
        }

        const campos = [
            'titulo', 'desayuno', 'almuerzo',
            'once', 'cena', 'recomendaciones'
        ];

        const valores = campos.map(c => req.body[c] ?? '');
        const fecha = req.body.fecha_termino;

        if (valores.some(v => typeof v !== 'string' || v.length > 5000) ||
            valores.slice(0, 5).some(v => !v.trim()) ||
            valores[0].length > 150 ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) {
            return res.status(400).json({ mensaje: 'Plan inválido' });
        }

        const { rows } = await db.query(`
            INSERT INTO planes_alimentarios
                (ficha_id,titulo,desayuno,almuerzo,once,cena,
                 recomendaciones,fecha_termino)
            SELECT $1,$2,$3,$4,$5,$6,$7,$8::date
            WHERE $8::date >= CURRENT_DATE
            RETURNING *
        `, [ficha.id, ...valores, fecha]);

        if (!rows.length) {
            return res.status(400).json({ mensaje: 'Fecha de término inválida' });
        }

        res.status(201).json(rows[0]);
    } catch (e) {
        if (['22007','22008'].includes(e.code)) {
            return res.status(400).json({ mensaje: 'Fecha inválida' });
        }
        manejarError(res, e);
    }
});

module.exports = router;
