-- Test query to check flights in your database
-- Run this directly in your PostgreSQL database to verify the data

SELECT id, airline, flight_number, 
       departure_airport_id, arrival_airport_id,
       price, duration
FROM flight 
ORDER BY id;

-- Also check airports
SELECT id, code, name, city FROM airport ORDER BY id;

-- Check if foreign key relationships are correct
SELECT f.id, f.flight_number, 
       da.code as departure_code, aa.code as arrival_code
FROM flight f
LEFT JOIN airport da ON f.departure_airport_id = da.id  
LEFT JOIN airport aa ON f.arrival_airport_id = aa.id
ORDER BY f.id;