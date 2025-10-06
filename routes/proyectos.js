const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

module.exports = (db) => {
  // Listar todos los proyectos
  router.get('/', (req, res) => {
    const query = `
      SELECT p.*, 
             GROUP_CONCAT(DISTINCT CONCAT(c.nombre, ' (', pc.rol, ')') SEPARATOR ', ') AS colaboradores
      FROM proyectos p
      LEFT JOIN proyecto_colaborador pc ON p.id_proyecto = pc.id_proyecto
      LEFT JOIN colaboradores c ON pc.id_colaborador = c.id_colaborador
      GROUP BY p.id_proyecto
      ORDER BY p.fecha_creacion DESC
    `;
    
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error obteniendo proyectos:', err);
        return res.status(500).send('Error del servidor');
      }
      res.render('proyectos/list', { 
        title: 'Lista de Proyectos',
        proyectos: results 
      });
    });
  });

  // Formulario para crear nuevo proyecto
  router.get('/nuevo', (req, res) => {
    // Obtener colaboradores para asignar al proyecto
    db.query('SELECT * FROM colaboradores', (err, colaboradores) => {
      if (err) {
        console.error('Error obteniendo colaboradores:', err);
        return res.status(500).send('Error del servidor');
      }
      res.render('proyectos/form', { 
        title: 'Nuevo Proyecto',
        proyecto: null, 
        colaboradores: colaboradores || [],
        proyectoColaboradores: []
      });
    });
  });

  // Crear nuevo proyecto
  router.post('/', upload.single('imagen'), (req, res) => {
    const { nombre, descripcion, fecha_inicio, fecha_fin, estado, colaboradores, roles } = req.body;
    
    // Validación básica
    if (!nombre) {
      return res.status(400).send('El nombre del proyecto es obligatorio');
    }
    
    const imagen = req.file ? req.file.filename : null;
    
    const query = 'INSERT INTO proyectos (nombre, descripcion, fecha_inicio, fecha_fin, estado, imagen) VALUES (?, ?, ?, ?, ?, ?)';
    
    db.query(query, [nombre, descripcion, fecha_inicio, fecha_fin, estado, imagen], (err, result) => {
      if (err) {
        console.error('Error creando proyecto:', err);
        return res.status(500).send('Error del servidor');
      }
      
      const proyectoId = result.insertId;
      
      // Asignar colaboradores al proyecto si se proporcionaron
      if (colaboradores && Array.isArray(colaboradores)) {
        colaboradores.forEach((colaboradorId, index) => {
          const rol = roles && roles[index] ? roles[index] : 'Colaborador';
          const asignacionQuery = 'INSERT INTO proyecto_colaborador (id_proyecto, id_colaborador, rol) VALUES (?, ?, ?)';
          db.query(asignacionQuery, [proyectoId, colaboradorId, rol]);
        });
      }
      
      res.redirect('/proyectos');
    });
  });

  // Formulario para editar proyecto
  router.get('/:id/editar', (req, res) => {
    const proyectoId = req.params.id;
    
    // Obtener proyecto
    db.query('SELECT * FROM proyectos WHERE id_proyecto = ?', [proyectoId], (err, proyectos) => {
      if (err) {
        console.error('Error obteniendo proyecto:', err);
        return res.status(500).send('Error del servidor');
      }
      
      if (proyectos.length === 0) {
        return res.status(404).send('Proyecto no encontrado');
      }
      
      const proyecto = proyectos[0];
      
      // Obtener todos los colaboradores
      db.query('SELECT * FROM colaboradores', (err, colaboradores) => {
        if (err) {
          console.error('Error obteniendo colaboradores:', err);
          return res.status(500).send('Error del servidor');
        }
        
        // Obtener colaboradores asignados a este proyecto
        db.query('SELECT * FROM proyecto_colaborador WHERE id_proyecto = ?', [proyectoId], (err, proyectoColaboradores) => {
          if (err) {
            console.error('Error obteniendo colaboradores del proyecto:', err);
            return res.status(500).send('Error del servidor');
          }
          
          res.render('proyectos/form', { 
            title: 'Editar Proyecto',
            proyecto: proyecto, 
            colaboradores: colaboradores || [],
            proyectoColaboradores: proyectoColaboradores || []
          });
        });
      });
    });
  });

  // Actualizar proyecto
  router.post('/:id', upload.single('imagen'), (req, res) => {
    const proyectoId = req.params.id;
    const { nombre, descripcion, fecha_inicio, fecha_fin, estado, colaboradores, roles } = req.body;
    
    // Validación básica
    if (!nombre) {
      return res.status(400).send('El nombre del proyecto es obligatorio');
    }
    
    // Obtener proyecto actual para conservar la imagen si no se sube una nueva
    db.query('SELECT imagen FROM proyectos WHERE id_proyecto = ?', [proyectoId], (err, results) => {
      if (err) {
        console.error('Error obteniendo proyecto:', err);
        return res.status(500).send('Error del servidor');
      }
      
      let imagen = results[0].imagen; // Mantener imagen actual por defecto
      
      // Si se subió una nueva imagen, usar esa
      if (req.file) {
        imagen = req.file.filename;
      }
      
      const query = 'UPDATE proyectos SET nombre = ?, descripcion = ?, fecha_inicio = ?, fecha_fin = ?, estado = ?, imagen = ? WHERE id_proyecto = ?';
      
      db.query(query, [nombre, descripcion, fecha_inicio, fecha_fin, estado, imagen, proyectoId], (err) => {
        if (err) {
          console.error('Error actualizando proyecto:', err);
          return res.status(500).send('Error del servidor');
        }
        
        // Actualizar asignaciones de colaboradores
        // Primero eliminar todas las asignaciones existentes
        db.query('DELETE FROM proyecto_colaborador WHERE id_proyecto = ?', [proyectoId], (err) => {
          if (err) {
            console.error('Error eliminando asignaciones:', err);
          }
          
          // Luego agregar las nuevas asignaciones
          if (colaboradores && Array.isArray(colaboradores)) {
            colaboradores.forEach((colaboradorId, index) => {
              const rol = roles && roles[index] ? roles[index] : 'Colaborador';
              const asignacionQuery = 'INSERT INTO proyecto_colaborador (id_proyecto, id_colaborador, rol) VALUES (?, ?, ?)';
              db.query(asignacionQuery, [proyectoId, colaboradorId, rol]);
            });
          }
          
          res.redirect('/proyectos');
        });
      });
    });
  });

  // Eliminar proyecto
  router.post('/:id/eliminar', (req, res) => {
    const proyectoId = req.params.id;
    
    db.query('DELETE FROM proyectos WHERE id_proyecto = ?', [proyectoId], (err) => {
      if (err) {
        console.error('Error eliminando proyecto:', err);
        return res.status(500).send('Error del servidor');
      }
      
      res.redirect('/proyectos');
    });
  });

  return router;
};