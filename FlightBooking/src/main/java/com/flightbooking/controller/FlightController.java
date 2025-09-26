
package com.flightbooking.controller;

import com.flightbooking.model.Flight;
import com.flightbooking.service.FlightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/flights")
@CrossOrigin(origins = "http://localhost:3000") // Allow React app to access this endpoint
public class FlightController {

    @Autowired
    private FlightService flightService;

    @GetMapping
    public List<Flight> getAllFlights() {
        List<Flight> flights = flightService.getAllFlights();
        System.out.println("Total flights available: " + flights.size());
        for (Flight flight : flights) {
            String departureCode = (flight.getDepartureAirport() != null) ? flight.getDepartureAirport().getCode() : "NULL";
            String arrivalCode = (flight.getArrivalAirport() != null) ? flight.getArrivalAirport().getCode() : "NULL";
            System.out.println("Flight ID: " + flight.getId() + " - " + flight.getFlightNumber() + 
                             " (" + departureCode + " -> " + arrivalCode + ")");
        }
        return flights;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Flight> getFlightById(@PathVariable Long id) {
        try {
            Flight flight = flightService.getFlightById(id);
            return ResponseEntity.ok(flight);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public List<Flight> searchFlights(
            @RequestParam String departureAirportCode,
            @RequestParam String arrivalAirportCode,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate departureDate,
            @RequestParam(defaultValue = "1") int passengers,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String airline,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer maxDuration,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) String earliestDeparture,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) String latestArrival) {
        return flightService.searchFlights(
            departureAirportCode, 
            arrivalAirportCode, 
            departureDate, 
            passengers,
            sortBy, 
            airline,
            minPrice,
            maxPrice,
            maxDuration,
            earliestDeparture,
            latestArrival
        );
    }
}
