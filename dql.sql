USE sofka_bank;

INSERT INTO persona (nombre, genero, edad, identificacion, direccion, telefono) VALUES
('Jose Lema', 'MASCULINO', 35, '1234567890', 'Otavalo sn y principal', '098254785'),
('Marianela Montalvo', 'FEMENINO', 28, '0987654321', 'Amazonas y NNUU', '097548965'),
('Juan Osorio', 'MASCULINO', 42, '1122334455', '13 junio y Equinoccial', '098874587');

INSERT INTO cliente (persona_id, cliente_id, contrasena, estado) VALUES
(1, 'CLI001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3N.t1lPxBp9gFW6V6oPy', TRUE),  -- password: 1234
(2, 'CLI002', '$2a$10$hashedpassword5678', TRUE),  -- password: 5678
(3, 'CLI003', '$2a$10$hashedpassword1245', TRUE);  -- password: 1245

INSERT INTO cuenta (numero_cuenta, tipo_cuenta, saldo_inicial, saldo_actual, estado, cliente_id) VALUES
('478758', 'AHORRO', 2000.00, 2000.00, TRUE, 'CLI001'),
('225487', 'CORRIENTE', 100.00, 100.00, TRUE, 'CLI002'),
('495878', 'AHORRO', 0.00, 0.00, TRUE, 'CLI003'),
('496825', 'AHORRO', 540.00, 540.00, TRUE, 'CLI002');
