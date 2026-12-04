const swaggerUi = require('swagger-ui-express');

const security = [{ bearerAuth: [] }];

const document = {
  openapi: '3.0.3',
  info: {
    title: 'NutriVida API',
    version: '1.0.0',
    description: 'API REST del sistema NutriVida. Gestión de pacientes, nutricionistas, servicios, planes y citas.'
  },
  servers: [
    { url: '/api/v1', description: 'Servidor actual' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths: {}
};

function endpoint(path, method, summary, options = {}) {
  if (!document.paths[path]) document.paths[path] = {};
  document.paths[path][method] = {
    tags: [options.tag || 'General'],
    summary,
    ...(options.auth ? { security } : {}),
    ...(options.body ? {
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: options.body,
              required: options.required || []
            }
          }
        }
      }
    } : {}),
    ...(options.params ? {
      parameters: options.params
    } : {}),
    responses: {
      200: { description: 'Operación correcta' },
      201: { description: 'Recurso creado' },
      400: { description: 'Datos inválidos' },
      401: { description: 'No autenticado' },
      403: { description: 'Sin permisos' },
      404: { description: 'No encontrado' },
      409: { description: 'Conflicto' }
    }
  };
}

const texto = { type: 'string' };
const entero = { type: 'integer' };
const booleano = { type: 'boolean' };
const precio = { type: 'number' };
const id = [{ name: 'id', in: 'path', required: true, schema: entero }];

endpoint('/auth/registro', 'post', 'Registrar paciente', {
  tag: 'Autenticación',
  body: { nombre: texto, correo: texto, password: texto },
  required: ['nombre', 'correo', 'password']
});

endpoint('/auth/login', 'post', 'Iniciar sesión', {
  tag: 'Autenticación',
  body: { correo: texto, password: texto },
  required: ['correo', 'password']
});

endpoint('/auth/perfil', 'get', 'Consultar perfil', {
  tag: 'Autenticación', auth: true
});

endpoint('/usuarios', 'get', 'Listar usuarios', {
  tag: 'Usuarios', auth: true
});

endpoint('/usuarios', 'post', 'Crear usuario', {
  tag: 'Usuarios', auth: true,
  body: { nombre: texto, correo: texto, password: texto, rol: texto },
  required: ['nombre', 'correo', 'password', 'rol']
});

endpoint('/usuarios/{id}', 'get', 'Consultar usuario', {
  tag: 'Usuarios', auth: true, params: id
});

endpoint('/usuarios/{id}', 'put', 'Actualizar usuario', {
  tag: 'Usuarios', auth: true, params: id,
  body: { nombre: texto, correo: texto, rol: texto, activo: booleano }
});

endpoint('/usuarios/{id}', 'delete', 'Desactivar usuario', {
  tag: 'Usuarios', auth: true, params: id
});

for (const [ruta, nombre, duracion] of [
  ['servicios', 'Servicios', 'duracion_minutos'],
  ['planes', 'Planes nutricionales', 'duracion_dias']
]) {
  endpoint('/' + ruta, 'get', 'Listar ' + nombre, { tag: nombre });

  endpoint('/' + ruta, 'post', 'Crear registro', {
    tag: nombre, auth: true,
    body: {
      nombre: texto,
      descripcion: texto,
      precio,
      [duracion]: entero
    }
  });

  endpoint('/' + ruta + '/{id}', 'put', 'Actualizar registro', {
    tag: nombre, auth: true, params: id,
    body: {
      nombre: texto,
      descripcion: texto,
      precio,
      [duracion]: entero,
      activo: booleano
    }
  });

  endpoint('/' + ruta + '/{id}', 'delete', 'Desactivar registro', {
    tag: nombre, auth: true, params: id
  });
}

endpoint('/nutricionistas', 'get', 'Listar nutricionistas', {
  tag: 'Nutricionistas'
});

endpoint('/nutricionistas/{id}/horarios', 'get', 'Consultar horarios disponibles', {
  tag: 'Nutricionistas',
  params: [
    ...id,
    {
      name: 'fecha',
      in: 'query',
      required: true,
      schema: { type: 'string', format: 'date' }
    }
  ]
});

endpoint('/citas', 'get', 'Listar citas según rol', {
  tag: 'Citas', auth: true
});

endpoint('/citas', 'post', 'Reservar cita', {
  tag: 'Citas', auth: true,
  body: {
    nutricionista_id: entero,
    servicio_id: entero,
    fecha_hora: {
      type: 'string',
      example: '2026-12-01T10:00'
    },
    observaciones: texto
  },
  required: ['nutricionista_id', 'servicio_id', 'fecha_hora']
});

endpoint('/citas/{id}/estado', 'patch', 'Cambiar estado de cita', {
  tag: 'Citas', auth: true, params: id,
  body: {
    estado: {
      type: 'string',
      enum: ['Confirmada', 'Cancelada', 'Completada', 'Inasistencia']
    }
  },
  required: ['estado']
});


endpoint('/categorias','get','Listar categorías');
endpoint('/categorias','post','Crear categoría',{auth:true,body:{nombre:texto},required:['nombre']});
endpoint('/categorias/{id}','put','Editar categoría',{auth:true,params:id,body:{nombre:texto}});
endpoint('/categorias/{id}','delete','Desactivar categoría',{auth:true,params:id});
endpoint('/recordatorios','get','Mis recordatorios',{auth:true});
endpoint('/recordatorios/{id}','patch','Marcar leído',{auth:true,params:id});
endpoint('/perfil','get','Mi perfil',{auth:true});
endpoint('/perfil','put','Actualizar perfil',{auth:true,body:{nombre:texto,correo:texto,telefono:texto}});
endpoint('/reportes','get','Reportes por rol',{auth:true});
endpoint('/citas/{id}/reprogramar','patch','Reprogramar cita',{auth:true,params:id,body:{fecha_hora:texto}});
endpoint('/clinica/pacientes','get','Pacientes asignados',{auth:true});
endpoint('/clinica/pacientes/{id}','get','Seguimiento clínico',{auth:true,params:id});
endpoint('/clinica/pacientes/{id}/ficha','put','Guardar ficha',{auth:true,params:id,body:{antecedentes:texto,alergias:texto,diagnostico:texto,objetivo:texto,observaciones:texto}});
endpoint('/clinica/fichas/{id}/mediciones','post','Registrar medición',{auth:true,params:id,body:{peso:precio,altura:precio,cintura:precio}});
endpoint('/clinica/fichas/{id}/planes','post','Registrar plan',{auth:true,params:id,body:{titulo:texto,desayuno:texto,almuerzo:texto,once:texto,cena:texto,recomendaciones:texto,fecha_termino:texto}});

endpoint('/contacto','post','Registrar mensaje',{body:{nombre:texto,correo:texto,mensaje:texto},required:['nombre','correo','mensaje']});
endpoint('/contacto','get','Mensajes recibidos',{auth:true});
module.exports = function configurarSwagger(app) {
  app.get('/api-docs.json', (req, res) => res.json(document));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(document));
};
