package com.flightbooking.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;

// @Component - DISABLED: Using DataLoaderNew instead to work with production database
@Order(2) // Run this after DatabaseConnectionVerifier
public class DataLoader implements CommandLineRunner {

    @Override
    public void run(String... args) throws Exception {
        // This DataLoader is DISABLED - we're using DataLoaderNew to work with production database
        System.out.println("DataLoader: DISABLED - Using DataLoaderNew for production database");
    }
}