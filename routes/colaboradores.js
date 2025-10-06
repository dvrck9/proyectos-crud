const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

module.exports = (db) => {
  // Listar todos los colaboradores
  router.get('/', (req, res) => {
    const query = `
      SELECT c.*, 
             GROUP_CONCAT(DISTINCT p.nombre SEPARATOR ', ') AS proyectos
      FROM colaboradores c
      LEFT JOIN proyecto_colaborador pc ON c.id_colaborador = pc.id_colaborador
      LEFT JOIN proyectos p ON pc.id_proyecto = p.id_proyecto
      GROUP BY c.id_colaborador
      ORDER BY c.fecha_creacion DESC
    `;
    
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error obteniendo colaboradores:', err);
        return res.status(500).send('Error del servidor');
      }
      res.render('colaboradores/list', { 
        title: 'Lista de Colaboradores',
        colaboradores: results 
      });
    });
  });

  // Formulario para crear nuevo colaborador
  router.get('/nuevo', (req, res) => {
    res.render('colaboradores/form', { 
      title: 'Nuevo Colaborador',
      colaborador: null 
    });
  });

  // Crear nuevo colaborador
  router.post('/', upload.single('imagen'), (req, res) => {
    const { nombre, email, telefono } = req.body;
    
    // Validación básica
    if (!nombre) {
      return res.status(400).send('El nombre del colaborador es obligatorio');
    }
    
    const imagen = req.file ? req.file.filename : null;
    
    const query = 'INSERT INTO colaboradores (nombre, email, telefono, imagen) VALUES (?, ?, ?, ?)';
    
    db.query(query, [nombre, email, telefono, imagen], (err) => {
      if (err) {
        console.error('Error creando colaborador:', err);
        return res.status(500).send('Error del servidor');
      }
      
      res.redirect('/colaboradores');
    });
  });

  // Formulario para editar colaborador
  router.get('/:id/editar', (req, res) => {
    const colaboradorId = req.params.id;
    
    db.query('SELECT * FROM colaboradores WHERE id_colaborador = ?', [colaboradorId], (err, colaboradores) => {
      if (err) {
        console.error('Error obteniendo colaborador:', err);
        return res.status(500).send('Error del servidor');
      }
      
      if (colaboradores.length === 0) {
        return res.status(404).send('Colaborador no encontrado');
      }
      
      res.render('colaboradores/form', { 
        title: 'Editar Colaborador',
        colaborador: colaboradores[0] 
      });
    });
  });

  // Actualizar colaborador
  router.post('/:id', upload.single('imagen'), (req, res) => {
    const colaboradorId = req.params.id;
    const { nombre, email, telefono } = req.body;
    
    // Validación básica
    if (!nombre) {
      return res.status(400).send('El nombre del colaborador es obligatorio');
    }
    
    // Obtener colaborador actual para conservar la imagen si no se sube una nueva
    db.query('SELECT imagen FROM colaboradores WHERE id_colaborador = ?', [colaboradorId], (err, results) => {
      if (err) {
        console.error('Error obteniendo colaborador:', err);
        return res.status(500).send('Error del servidor');
      }
      
      let imagen = results[0].imagen; // Mantener imagen actual por defecto
      
      // Si se subió una nueva imagen, usar esa
      if (req.file) {
        imagen = req.file.filename;
      }
      
      const query = 'UPDATE colaboradores SET nombre = ?, email = ?, telefono = ?, imagen = ? WHERE id_colaborador = ?';
      
      db.query(query, [nombre, email, telefono, imagen, colaboradorId], (err) => {
        if (err) {
          console.error('Error actualizando colaborador:', err);
          return res.status(500).send('Error del servidor');
        }
        
        res.redirect('/colaboradores');
      });
    });
  });

  // Eliminar colaborador
  router.post('/:id/eliminar', (req, res) => {
    const colaboradorId = req.params.id;
    
    db.query('DELETE FROM colaboradores WHERE id_colaborador = ?', [colaboradorId], (err) => {
      if (err) {
        console.error('Error eliminando colaborador:', err);
        return res.status(500).send('Error del servidor');
      }
      
      res.redirect('/colaboradores');
    });
  });

  return router;
};