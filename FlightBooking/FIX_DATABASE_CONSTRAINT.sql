-- IMPORTANT: Run this SQL script in your PostgreSQL database to fix the foreign key constraint issue
-- You can use pgAdmin, DBeaver, or any PostgreSQL client to execute these commands

-- Step 1: Check current foreign key constraints
SELECT 
    tc.table_name, 
    tc.constraint_name,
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
AND tc.table_name = 'bookings'
AND kcu.column_name = 'flight_id';

-- Step 2: Drop the existing incorrect foreign key constraint
-- (This constraint is referencing the wrong table name "flights" instead of "flight")
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_flight_id_fkey;

-- Step 3: Recreate the foreign key constraint with correct table reference
-- Now it will correctly reference the "flight" table (singular)
ALTER TABLE bookings ADD CONSTRAINT bookings_flight_id_fkey 
FOREIGN KEY (flight_id) REFERENCES flight(id);

-- Step 4: Verify the fix worked
SELECT 
    tc.table_name, 
    tc.constraint_name,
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
AND tc.table_name = 'bookings'
AND kcu.column_name = 'flight_id';

-- Step 5: Test that flight ID 52 exists in the flight table
SELECT id, airline, flight_number FROM flight WHERE id = 52;

-- Expected output should show: 52, "Air India", "AI380"