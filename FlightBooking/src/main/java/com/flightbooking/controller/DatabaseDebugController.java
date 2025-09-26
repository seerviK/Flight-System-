package com.flightbooking.controller;

import com.flightbooking.repository.AirportRepository;
import com.flightbooking.repository.FlightRepository;
import com.flightbooking.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/debug")
public class DatabaseDebugController {

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private AirportRepository airportRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private DataSource dataSource;

    @GetMapping("/database-info")
    public Map<String, Object> getDatabaseInfo() {
        Map<String, Object> info = new HashMap<>();
        
        try {
            // JPA counts
            long airportCountJpa = airportRepository.count();
            long flightCountJpa = flightRepository.count();
            long bookingCountJpa = bookingRepository.count();
            
            info.put("airports_jpa_count", airportCountJpa);
            info.put("flights_jpa_count", flightCountJpa);
            info.put("bookings_jpa_count", bookingCountJpa);
            
            // Direct SQL counts to compare with JPA
            try (Connection conn = dataSource.getConnection()) {
                // Check table existence and counts
                String[] tables = {"airport", "flight", "booking", "passenger"};
                for (String table : tables) {
                    try (PreparedStatement stmt = conn.prepareStatement("SELECT COUNT(*) FROM " + table)) {
                        ResultSet rs = stmt.executeQuery();
                        if (rs.next()) {
                            info.put(table + "_sql_count", rs.getLong(1));
                        }
                    } catch (Exception e) {
                        info.put(table + "_sql_error", e.getMessage());
                    }
                }
                
                // Check flight table structure and ALL flights
                try (PreparedStatement stmt = conn.prepareStatement(
                    "SELECT id, airline, flight_number, departure_airport_id, arrival_airport_id " +
                    "FROM flight ORDER BY id")) {
                    ResultSet rs = stmt.executeQuery();
                    int count = 0;
                    while (rs.next()) {
                        Map<String, Object> flightInfo = new HashMap<>();
                        flightInfo.put("id", rs.getLong("id"));
                        flightInfo.put("airline", rs.getString("airline"));
                        flightInfo.put("flight_number", rs.getString("flight_number"));
                        flightInfo.put("departure_airport_id", rs.getLong("departure_airport_id"));
                        flightInfo.put("arrival_airport_id", rs.getLong("arrival_airport_id"));
                        info.put("sample_flight_" + count, flightInfo);
                        count++;
                    }
                } catch (Exception e) {
                    info.put("sample_flights_error", e.getMessage());
                }
                
                // Check airport data
                try (PreparedStatement stmt = conn.prepareStatement(
                    "SELECT id, code, name FROM airport ORDER BY id LIMIT 5")) {
                    ResultSet rs = stmt.executeQuery();
                    int count = 0;
                    while (rs.next() && count < 5) {
                        Map<String, Object> airportInfo = new HashMap<>();
                        airportInfo.put("id", rs.getLong("id"));
                        airportInfo.put("code", rs.getString("code"));
                        airportInfo.put("name", rs.getString("name"));
                        info.put("sample_airport_" + count, airportInfo);
                        count++;
                    }
                } catch (Exception e) {
                    info.put("sample_airports_error", e.getMessage());
                }
                
            }
            
        } catch (Exception e) {
            info.put("error", e.getMessage());
            e.printStackTrace();
        }
        
        return info;
    }

    @GetMapping("/flight-check")
    public Map<String, Object> checkSpecificFlights() {
        Map<String, Object> result = new HashMap<>();
        
        // Check if flights 1-30 exist using JPA
        for (int i = 1; i <= 30; i++) {
            try {
                boolean exists = flightRepository.existsById((long) i);
                result.put("flight_" + i + "_exists_jpa", exists);
            } catch (Exception e) {
                result.put("flight_" + i + "_jpa_error", e.getMessage());
            }
        }
        
        return result;
    }

    @GetMapping("/schema-check")
    public Map<String, Object> checkDatabaseSchema() {
        Map<String, Object> result = new HashMap<>();
        
        try (Connection conn = dataSource.getConnection()) {
            // List all tables in the database
            try (PreparedStatement stmt = conn.prepareStatement(
                "SELECT table_name FROM information_schema.tables " +
                "WHERE table_schema = 'public' ORDER BY table_name")) {
                ResultSet rs = stmt.executeQuery();
                int tableCount = 0;
                while (rs.next()) {
                    result.put("table_" + tableCount, rs.getString("table_name"));
                    tableCount++;
                }
                result.put("total_tables", tableCount);
            }
            
            // Check table structure
            try (PreparedStatement stmt = conn.prepareStatement(
                "SELECT column_name, data_type, is_nullable " +
                "FROM information_schema.columns " +
                "WHERE table_name = 'flight' " +
                "ORDER BY ordinal_position")) {
                ResultSet rs = stmt.executeQuery();
                int colCount = 0;
                while (rs.next()) {
                    Map<String, Object> columnInfo = new HashMap<>();
                    columnInfo.put("column_name", rs.getString("column_name"));
                    columnInfo.put("data_type", rs.getString("data_type"));
                    columnInfo.put("is_nullable", rs.getString("is_nullable"));
                    result.put("flight_column_" + colCount, columnInfo);
                    colCount++;
                }
            }
            
            // Check foreign key constraints
            try (PreparedStatement stmt = conn.prepareStatement(
                "SELECT tc.constraint_name, tc.table_name, kcu.column_name, " +
                "ccu.table_name AS foreign_table_name, ccu.column_name AS foreign_column_name " +
                "FROM information_schema.table_constraints AS tc " +
                "JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name " +
                "JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name " +
                "WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_name = 'flight'")) {
                ResultSet rs = stmt.executeQuery();
                int fkCount = 0;
                while (rs.next()) {
                    Map<String, Object> fkInfo = new HashMap<>();
                    fkInfo.put("constraint_name", rs.getString("constraint_name"));
                    fkInfo.put("column_name", rs.getString("column_name"));
                    fkInfo.put("foreign_table", rs.getString("foreign_table_name"));
                    fkInfo.put("foreign_column", rs.getString("foreign_column_name"));
                    result.put("flight_fk_" + fkCount, fkInfo);
                    fkCount++;
                }
            }
            
            // Check if there are flights with NULL airport references
            try (PreparedStatement stmt = conn.prepareStatement(
                "SELECT COUNT(*) as count_null_departure FROM flight WHERE departure_airport_id IS NULL")) {
                ResultSet rs = stmt.executeQuery();
                if (rs.next()) {
                    result.put("flights_with_null_departure_airport", rs.getInt("count_null_departure"));
                }
            }
            
            try (PreparedStatement stmt = conn.prepareStatement(
                "SELECT COUNT(*) as count_null_arrival FROM flight WHERE arrival_airport_id IS NULL")) {
                ResultSet rs = stmt.executeQuery();
                if (rs.next()) {
                    result.put("flights_with_null_arrival_airport", rs.getInt("count_null_arrival"));
                }
            }
            
        } catch (Exception e) {
            result.put("error", e.getMessage());
            e.printStackTrace();
        }
        
        return result;
    }

    @GetMapping("/list-tables")
    public Map<String, Object> listAllTables() {
        Map<String, Object> result = new HashMap<>();
        
        try (Connection conn = dataSource.getConnection()) {
            // List all tables in the database
            try (PreparedStatement stmt = conn.prepareStatement(
                "SELECT table_name FROM information_schema.tables " +
                "WHERE table_schema = 'public' ORDER BY table_name")) {
                ResultSet rs = stmt.executeQuery();
                int tableCount = 0;
                while (rs.next()) {
                    result.put("table_" + tableCount, rs.getString("table_name"));
                    tableCount++;
                }
                result.put("total_tables", tableCount);
            }
            
            // Check row counts for all potential table names
            String[] possibleTables = {"airport", "airports", "flight", "flights", 
                                     "booking", "bookings", "passenger", "passengers"};
            
            for (String tableName : possibleTables) {
                try (PreparedStatement stmt = conn.prepareStatement("SELECT COUNT(*) FROM " + tableName)) {
                    ResultSet rs = stmt.executeQuery();
                    if (rs.next()) {
                        result.put(tableName + "_count", rs.getLong(1));
                    }
                } catch (Exception e) {
                    result.put(tableName + "_error", "Table does not exist or error: " + e.getMessage());
                }
            }
            
        } catch (Exception e) {
            result.put("error", e.getMessage());
            e.printStackTrace();
        }
        
        return result;
    }
}