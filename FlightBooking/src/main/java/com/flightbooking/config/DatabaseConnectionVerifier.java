package com.flightbooking.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;

@Component
@Order(1) // Run this before DataLoader
public class DatabaseConnectionVerifier implements CommandLineRunner {

    @Autowired
    private DataSource dataSource;

    @Override
    public void run(String... args) throws Exception {
        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData metaData = connection.getMetaData();
            System.out.println("=== DATABASE CONNECTION INFO ===");
            System.out.println("Database URL: " + metaData.getURL());
            System.out.println("Database Product: " + metaData.getDatabaseProductName());
            System.out.println("Database Version: " + metaData.getDatabaseProductVersion());
            System.out.println("Driver Name: " + metaData.getDriverName());
            System.out.println("Connection successful: " + !connection.isClosed());
            System.out.println("=== END CONNECTION INFO ===");
        } catch (Exception e) {
            System.err.println("DATABASE CONNECTION FAILED: " + e.getMessage());
            e.printStackTrace();
        }
    }
}