const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Configuración de la base de datos
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyectos_db'
});

// Conectar a la base de datos
db.connect((err) => {
  if (err) {
    console.error('Error conectando a la base de datos:', err);
    return;
  }
  console.log('Conectado a la base de datos MySQL');
  
  // Crear tablas si no existen - CORREGIDO
  createTables();
});

// Función corregida para crear tablas
function createTables() {
  // Crear tabla de colaboradores primero
  const createColaboradores = `
    CREATE TABLE IF NOT EXISTS colaboradores (
      id_colaborador INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL,
      email VARCHAR(100),
      telefono VARCHAR(20),
      imagen VARCHAR(255),
      fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.query(createColaboradores, (err) => {
    if (err) {
      console.error('❌ Error creando tabla colaboradores:', err);
      return;
    }
    console.log('✅ Tabla colaboradores verificada/creada');
    
    // Crear tabla de proyectos después
    const createProyectos = `
      CREATE TABLE IF NOT EXISTS proyectos (
        id_proyecto INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        descripcion TEXT,
        fecha_inicio DATE,
        fecha_fin DATE,
        estado ENUM('activo', 'completado', 'pendiente') DEFAULT 'pendiente',
        imagen VARCHAR(255),
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    db.query(createProyectos, (err) => {
      if (err) {
        console.error('❌ Error creando tabla proyectos:', err);
        return;
      }
      console.log('✅ Tabla proyectos verificada/creada');
      
      // Finalmente crear la tabla de relación
      const createRelacion = `
        CREATE TABLE IF NOT EXISTS proyecto_colaborador (
          id_proyecto_colaborador INT AUTO_INCREMENT PRIMARY KEY,
          id_proyecto INT,
          id_colaborador INT,
          rol VARCHAR(50),
          FOREIGN KEY (id_proyecto) REFERENCES proyectos(id_proyecto) ON DELETE CASCADE,
          FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id_colaborador) ON DELETE CASCADE
        )
      `;
      
      db.query(createRelacion, (err) => {
        if (err) {
          console.error('❌ Error creando tabla relación:', err);
          return;
        }
        console.log('✅ Tabla relación verificada/creada');
        console.log('🎉 Todas las tablas están listas!');
      });
    });
  });
}

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Configuración del motor de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Rutas
app.use('/proyectos', require('./routes/proyectos')(db));
app.use('/colaboradores', require('./routes/colaboradores')(db));

// Ruta principal
app.get('/', (req, res) => {
  res.render('index', { title: 'Sistema de Gestión de Proyectos' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});