package com.flightbooking.controller;

import com.flightbooking.model.Airport;
import com.flightbooking.repository.AirportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/airports")
@CrossOrigin(origins = "http://localhost:3000") // Allow React app to access this endpoint
public class AirportController {

    @Autowired
    private AirportRepository airportRepository;

    @GetMapping
    public List<Airport> getAllAirports() {
        System.out.println("AirportController: getAllAirports() called");
        List<Airport> airports = airportRepository.findAll();
        System.out.println("Fetching airports for frontend - found: " + airports.size());
        for (Airport airport : airports) {
            System.out.println("Airport: " + airport.getCode() + " - " + airport.getName() + " (" + airport.getCity() + ")");
        }
        return airports;
    }

    @GetMapping("/{code}")
    public Airport getAirportByCode(@PathVariable String code) {
        System.out.println("AirportController: getAirportByCode() called with code: " + code);
        return airportRepository.findByCode(code.toUpperCase());
    }
}

// Additional controller for singular mapping to handle both /api/airport and /api/airports
@RestController
@RequestMapping("/api/airport")
@CrossOrigin(origins = "http://localhost:3000")
class AirportSingularController {

    @Autowired
    private AirportRepository airportRepository;

    @GetMapping
    public List<Airport> getAllAirports() {
        System.out.println("AirportSingularController: getAllAirports() called");
        List<Airport> airports = airportRepository.findAll();
        System.out.println("Fetching airports for frontend - found: " + airports.size());
        for (Airport airport : airports) {
            System.out.println("Airport: " + airport.getCode() + " - " + airport.getName() + " (" + airport.getCity() + ")");
        }
        return airports;
    }
}