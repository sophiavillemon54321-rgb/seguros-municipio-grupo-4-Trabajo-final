CREATE DATABASE IF NOT EXISTS seguros_municipio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE seguros_municipio_db;

CREATE TABLE usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  usuario    VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  imagen     VARCHAR(255) DEFAULT NULL,
  rol        ENUM('admin','usuario','moderador') NOT NULL DEFAULT 'usuario',
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE personas (
  dni        VARCHAR(20)  PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  apellidos  VARCHAR(100) NOT NULL,
  direccion  VARCHAR(150) NOT NULL,
  poblacion  VARCHAR(100) NOT NULL,
  telefono   VARCHAR(20)  NOT NULL
);

CREATE TABLE vehiculos (
  matricula  VARCHAR(15) PRIMARY KEY,
  marca      VARCHAR(50) NOT NULL,
  modelo     VARCHAR(50) NOT NULL
);

CREATE TABLE persona_vehiculo (
  dni               VARCHAR(20) NOT NULL,
  matricula         VARCHAR(15) NOT NULL,
  fecha_adquisicion DATE DEFAULT (CURRENT_DATE),
  PRIMARY KEY (dni, matricula),
  FOREIGN KEY (dni) REFERENCES personas(dni) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (matricula) REFERENCES vehiculos(matricula) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE accidentes (
  num_referencia INT AUTO_INCREMENT PRIMARY KEY,
  fecha          DATE         NOT NULL,
  lugar          VARCHAR(150) NOT NULL,
  hora           TIME         NOT NULL
);

CREATE TABLE accidente_participacion (
  id_participacion INT AUTO_INCREMENT PRIMARY KEY,
  num_referencia   INT         NOT NULL,
  dni              VARCHAR(20) NOT NULL,
  matricula        VARCHAR(15) NOT NULL,
  rol_en_accidente VARCHAR(50) DEFAULT 'Conductor',
  FOREIGN KEY (num_referencia) REFERENCES accidentes(num_referencia) ON DELETE CASCADE,
  FOREIGN KEY (dni) REFERENCES personas(dni) ON DELETE CASCADE,
  FOREIGN KEY (matricula) REFERENCES vehiculos(matricula) ON DELETE CASCADE
);

CREATE TABLE multas (
  num_referencia     INT AUTO_INCREMENT PRIMARY KEY,
  fecha              DATE          NOT NULL,
  hora               TIME          NOT NULL,
  lugar              VARCHAR(150)  NOT NULL,
  importe            DECIMAL(10,2) NOT NULL,
  dni_conductor      VARCHAR(20)   NOT NULL,
  matricula_vehiculo VARCHAR(15)   NOT NULL,
  FOREIGN KEY (dni_conductor) REFERENCES personas(dni) ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY (matricula_vehiculo) REFERENCES vehiculos(matricula) ON DELETE RESTRICT ON UPDATE CASCADE
);
