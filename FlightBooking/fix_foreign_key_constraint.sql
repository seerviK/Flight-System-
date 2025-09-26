-- Fix foreign key constraint to reference correct table name 'flight'

-- First, drop the existing foreign key constraint
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_flight_id_fkey;

-- Recreate the foreign key constraint to reference the 'flight' table (singular)
ALTER TABLE bookings ADD CONSTRAINT bookings_flight_id_fkey 
FOREIGN KEY (flight_id) REFERENCES flight(id);

-- Verify the constraint
SELECT 
    tc.table_name, 
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name = 'bookings';