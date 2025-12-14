USE airline_db;


-- AIRPORTS (AZERBAIJAN)

INSERT INTO AIRPORT (airport_code, name, city, state) VALUES
('GYD', 'Heydar Aliyev International Airport', 'Baku', 'AZ'),
('KVD', 'Ganja International Airport', 'Ganja', 'AZ'),
('NAJ', 'Nakhchivan International Airport', 'Nakhchivan', 'AZ');

-- AIRPLANE TYPES
INSERT INTO AIRPLANE_TYPE (airplane_type_name, max_seats, company) VALUES
('A320', 180, 'Airbus'),
('A319', 144, 'Airbus');

-- AIRPLANES
INSERT INTO AIRPLANE (airplane_id, airplane_type_name) VALUES
(2001, 'A320'),
(2002, 'A319');

-- CAN_LAND (airplane type ↔ airport)
INSERT INTO CAN_LAND (airplane_type_name, airport_code) VALUES
('A320', 'GYD'),
('A320', 'KVD'),
('A320', 'NAJ'),
('A319', 'GYD'),
('A319', 'KVD'),
('A319', 'NAJ');

-- FLIGHTS (AZAL)
INSERT INTO FLIGHT (flight_number, airline, weekdays) VALUES
('AZ101', 'AZAL', 'Mon,Tue,Wed,Thu,Fri'),
('AZ205', 'AZAL', 'Mon,Wed,Fri,Sun');

-- FLIGHT LEGS
INSERT INTO FLIGHT_LEG
(flight_number, leg_number, departure_airport_code, arrival_airport_code,
 scheduled_departure_time, scheduled_arrival_time)
VALUES
('AZ101', 1, 'GYD', 'KVD', '08:30:00', '09:40:00'),
('AZ205', 1, 'GYD', 'NAJ', '15:00:00', '16:10:00');

-- FARES (PRICE — AZN)
INSERT INTO FARE
(flight_number, leg_number, class, price, currency)
VALUES
('AZ101', 1, 'Economy', 90.00, 'AZN'),
('AZ101', 1, 'Business', 210.00, 'AZN'),
('AZ205', 1, 'Economy', 110.00, 'AZN');

-- LEG INSTANCES
-- ⚠ seats = airplane_type.max_seats (trigger tələbi)
INSERT INTO LEG_INSTANCE
(flight_number, leg_number, flight_date, airplane_id,
 number_of_available_seats, departure_airport_code, arrival_airport_code,
 departure_time, arrival_time)
VALUES
('AZ101', 1, '2025-12-14', 2001, 180, 'GYD', 'KVD', NULL, NULL),
('AZ101', 1, '2025-12-15', 2001, 180, 'GYD', 'KVD', NULL, NULL),
('AZ205', 1, '2025-12-14', 2002, 144, 'GYD', 'NAJ', NULL, NULL);

-- SAMPLE CUSTOMER (AZ)
INSERT INTO CUSTOMER (name, phone) VALUES
('Nihat Garayev', '0501234567');

