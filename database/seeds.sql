USE seguros_municipio_db;

INSERT INTO usuarios (usuario, password, imagen, rol) VALUES
('admin', '$2b$10$1IJyiLOnGW.3Oh/jMvF7WehUFloFAJ/E494U/yLIDMTUe3XfzpVNS', 'https://ui-avatars.com/api/?name=Admin+Seguros&background=ec4899&color=fff', 'admin'),
('sophia.villegas', '$2b$10$1IJyiLOnGW.3Oh/jMvF7WehUFloFAJ/E494U/yLIDMTUe3XfzpVNS', 'https://ui-avatars.com/api/?name=Sophia+Villegas&background=f472b6&color=fff', 'admin'),
('nicolas.gomez', '$2b$10$1IJyiLOnGW.3Oh/jMvF7WehUFloFAJ/E494U/yLIDMTUe3XfzpVNS', 'https://ui-avatars.com/api/?name=Nicolas+Gomez&background=0ea5e9&color=fff', 'usuario'),
('cristhian.marin', '$2b$10$1IJyiLOnGW.3Oh/jMvF7WehUFloFAJ/E494U/yLIDMTUe3XfzpVNS', 'https://ui-avatars.com/api/?name=Cristhian+Marin&background=6366f1&color=fff', 'moderador'),
('agente.transito', '$2b$10$1IJyiLOnGW.3Oh/jMvF7WehUFloFAJ/E494U/yLIDMTUe3XfzpVNS', NULL, 'usuario');

INSERT INTO personas (dni, nombre, apellidos, direccion, poblacion, telefono) VALUES
('1088001001', 'Carlos Alberto', 'Restrepo Mejía', 'Cra 7 # 18-45', 'Pereira', '3104567890'),
('1088002002', 'Valentina', 'Osorio Gómez', 'Calle 24 # 12-10', 'Dosquebradas', '3119876543'),
('1088003003', 'Andrés Felipe', 'Cardona Toro', 'Av. Circunvalar # 9-30', 'Pereira', '3205551234'),
('1088004004', 'Mariana', 'Quintero Ríos', 'Calle 50 # 15-22', 'Dosquebradas', '3157778899'),
('1088005005', 'Jorge Iván', 'Salazar Pérez', 'Cra 14 # 32-08', 'Santa Rosa de Cabal', '3002223344');

INSERT INTO vehiculos (matricula, marca, modelo) VALUES
('KLM-456', 'Mazda', 'Mazda 3 Touring 2023'),
('PQR-789', 'Chevrolet', 'Onix Turbo 2024'),
('XYZ-123', 'Renault', 'Duster Intens 2022'),
('ABC-987', 'Toyota', 'Corolla Cross 2025'),
('JKL-321', 'Kia', 'Sportage 2021');

INSERT INTO persona_vehiculo (dni, matricula, fecha_adquisicion) VALUES
('1088001001', 'KLM-456', '2023-05-10'),
('1088002002', 'KLM-456', '2023-05-10'),
('1088002002', 'PQR-789', '2024-01-15'),
('1088003003', 'XYZ-123', '2022-08-20'),
('1088004004', 'ABC-987', '2025-02-01');

INSERT INTO accidentes (fecha, lugar, hora) VALUES
('2026-10-05', 'Av. 30 de Agosto con Calle 50, Pereira', '08:15:00'),
('2026-10-12', 'Viaducto César Gaviria Trujillo', '17:45:00'),
('2026-11-02', 'Av. Simón Bolívar # 35, Dosquebradas', '12:30:00'),
('2026-11-18', 'Glorieta Turín, Pereira', '19:10:00'),
('2026-11-28', 'Calle 19 con Carrera 8, Pereira', '14:20:00');

INSERT INTO accidente_participacion (num_referencia, dni, matricula, rol_en_accidente) VALUES
(1, '1088001001', 'KLM-456', 'Conductor afectado'),
(1, '1088003003', 'XYZ-123', 'Conductor responsable'),
(2, '1088002002', 'PQR-789', 'Conductor involucrado'),
(3, '1088004004', 'ABC-987', 'Conductor involucrado'),
(4, '1088005005', 'JKL-321', 'Conductor involucrado');

INSERT INTO multas (fecha, hora, lugar, importe, dni_conductor, matricula_vehiculo) VALUES
('2026-10-06', '09:30:00', 'Av. Circunvalar # 12, Pereira', 580000.00, '1088003003', 'XYZ-123'),
('2026-10-15', '15:20:00', 'Av. 30 de Agosto # 40, Pereira', 1160000.00, '1088001001', 'KLM-456'),
('2026-11-01', '11:00:00', 'Centro Comercial El Progreso, Dosquebradas', 580000.00, '1088002002', 'PQR-789'),
('2026-11-14', '22:15:00', 'Variante La Romelia - El Pollo', 870000.00, '1088004004', 'ABC-987'),
('2026-11-25', '16:40:00', 'Carrera 10 con Calle 21, Pereira', 290000.00, '1088005005', 'JKL-321');