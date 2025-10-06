const mysql = require('mysql2/promise');

async function createDatabaseAndTables() {
  try {
    // 🔧 Conexión al servidor MySQL (sin base de datos)
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',    // 👈 Cambia si tu usuario es distinto
      password: ''     // 👈 Coloca tu contraseña si tienes
    });

    // 🏗 Crear base de datos si no existe
    await connection.query(`CREATE DATABASE IF NOT EXISTS proyecto_crud`);
    console.log('✅ Base de datos "proyecto_crud" verificada o creada.');

    // 🔄 Cambiar el contexto a la base de datos
    await connection.changeUser({ database: 'proyecto_crud' });

    // 🧱 Crear tabla colaboradores
    await connection.query(`
      CREATE TABLE IF NOT EXISTS colaboradores (
        id_colaborador INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100),
        telefono VARCHAR(20),
        imagen VARCHAR(255),
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tabla "colaboradores" creada.');

    // 🧱 Crear tabla proyectos
    await connection.query(`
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
    `);
    console.log('✅ Tabla "proyectos" creada.');

    // 🧱 Crear tabla intermedia proyecto_colaborador
    await connection.query(`
      CREATE TABLE IF NOT EXISTS proyecto_colaborador (
        id_proyecto_colaborador INT AUTO_INCREMENT PRIMARY KEY,
        id_proyecto INT,
        id_colaborador INT,
        rol VARCHAR(50),
        FOREIGN KEY (id_proyecto) REFERENCES proyectos(id_proyecto) ON DELETE CASCADE,
        FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id_colaborador) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabla "proyecto_colaborador" creada.');

    await connection.end();
    console.log('🎉 Todas las tablas se han creado correctamente.');
  } catch (error) {
    console.error('❌ Error creando tablas:', error);
  }
}

createDatabaseAndTables();
