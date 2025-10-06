import mysql from 'mysql2/promise';
import 'dotenv/config';

(async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT
    });

    // Crear la base de datos si no existe
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    await connection.query(`USE ${process.env.DB_NAME}`);

    // Crear tablas
    const tables = `
      CREATE TABLE IF NOT EXISTS colaboradores (
        id_colaborador INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100),
        telefono VARCHAR(20),
        imagen VARCHAR(255),
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS proyectos (
        id_proyecto INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        descripcion TEXT,
        fecha_inicio DATE,
        fecha_fin DATE,
        estado ENUM('activo', 'completado', 'pendiente') DEFAULT 'pendiente',
        imagen VARCHAR(255),
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS proyecto_colaborador (
        id_proyecto_colaborador INT AUTO_INCREMENT PRIMARY KEY,
        id_proyecto INT,
        id_colaborador INT,
        rol VARCHAR(50),
        FOREIGN KEY (id_proyecto) REFERENCES proyectos(id_proyecto) ON DELETE CASCADE,
        FOREIGN KEY (id_colaborador) REFERENCES colaboradores(id_colaborador) ON DELETE CASCADE
      );
    `;

    await connection.query(tables);
    console.log('✅ Tablas creadas correctamente.');

    await connection.end();
  } catch (err) {
    console.error('❌ Error creando tablas:', err);
  }
})();
