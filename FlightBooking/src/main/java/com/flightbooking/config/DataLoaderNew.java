package com.flightbooking.config;

import com.flightbooking.model.Flight;
import com.flightbooking.repository.AirportRepository;
import com.flightbooking.repository.BookingRepository;
import com.flightbooking.repository.FlightRepository;
import com.flightbooking.repository.PassengerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@Order(2) // Run this after DatabaseConnectionVerifier
public class DataLoaderNew implements CommandLineRunner {

    @Autowired
    private AirportRepository airportRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PassengerRepository passengerRepository;

    @Override
    public void run(String... args) throws Exception {
        // Show what's currently in the database
        long airportCount = airportRepository.count();
        long flightCount = flightRepository.count();
        long bookingCount = bookingRepository.count();
        
        System.out.println("=== DATABASE STATUS ON STARTUP ===");
        System.out.println("Airports in database: " + airportCount);
        System.out.println("Flights in database: " + flightCount);
        System.out.println("Bookings in database: " + bookingCount);
        
        if (flightCount > 0) {
            System.out.println("=== EXISTING FLIGHTS (Sample) ===");
            List<Flight> existingFlights = flightRepository.findAll();
            int displayCount = Math.min(10, existingFlights.size());
            for (int i = 0; i < displayCount; i++) {
                Flight flight = existingFlights.get(i);
                System.out.println("Flight ID: " + flight.getId() + " - " + 
                    flight.getFlightNumber() + " (" + 
                    (flight.getDepartureAirport() != null ? flight.getDepartureAirport().getCode() : "NULL") + 
                    " -> " + 
                    (flight.getArrivalAirport() != null ? flight.getArrivalAirport().getCode() : "NULL") + 
                    ") Price: $" + flight.getPrice());
            }
            if (existingFlights.size() > 10) {
                System.out.println("... and " + (existingFlights.size() - 10) + " more flights");
            }
        }
        System.out.println("=== END DATABASE STATUS ===");
        
        // ALWAYS work with existing database data - never create sample data
        System.out.println("Working with existing database data - " + flightCount + " flights, " + 
                          airportCount + " airports, " + bookingCount + " bookings");
        System.out.println("DataLoader: Using production database - no sample data creation needed");
        
        // Validate that we have all flights from 1 to 30 as expected
        if (flightCount == 30) {
            System.out.println("✅ All 30 flights found in database - ready for booking operations");
        } else if (flightCount > 0) {
            System.out.println("⚠️  Found " + flightCount + " flights in database - system ready for operations");
        } else {
            System.out.println("❌ No flights found in database - please check database connection");
        }
    }
}