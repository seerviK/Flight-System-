
package com.flightbooking.service;

import com.flightbooking.model.Flight;
import com.flightbooking.repository.FlightRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FlightService {

    @Autowired
    private FlightRepository flightRepository;

    public List<Flight> searchFlights(
            String departureAirportCode, 
            String arrivalAirportCode, 
            LocalDate departureDate, 
            int passengers,
            String sortBy, 
            String airline,
            Double minPrice,
            Double maxPrice,
            Integer maxDuration,
            String earliestDeparture,
            String latestArrival) {
        
        LocalDateTime startOfDay = departureDate.atStartOfDay();
        
        List<Flight> flights = flightRepository.searchFlights(departureAirportCode, arrivalAirportCode, startOfDay);
        
        // Filter flights within the departure date
        flights = flights.stream()
                .filter(flight -> flight.getDepartureTime().toLocalDate().equals(departureDate))
                .collect(Collectors.toList());

        // Apply filters
        if (airline != null && !airline.isEmpty()) {
            flights = flights.stream()
                    .filter(flight -> flight.getAirline().equalsIgnoreCase(airline))
                    .collect(Collectors.toList());
        }

        if (minPrice != null) {
            flights = flights.stream()
                    .filter(flight -> flight.getPrice().compareTo(BigDecimal.valueOf(minPrice)) >= 0)
                    .collect(Collectors.toList());
        }

        if (maxPrice != null) {
            flights = flights.stream()
                    .filter(flight -> flight.getPrice().compareTo(BigDecimal.valueOf(maxPrice)) <= 0)
                    .collect(Collectors.toList());
        }

        if (maxDuration != null) {
            flights = flights.stream()
                    .filter(flight -> flight.getDuration() <= maxDuration)
                    .collect(Collectors.toList());
        }

        if (earliestDeparture != null) {
            LocalTime earliestTime = LocalTime.parse(earliestDeparture);
            flights = flights.stream()
                    .filter(flight -> flight.getDepartureTime().toLocalTime().isAfter(earliestTime) || 
                                    flight.getDepartureTime().toLocalTime().equals(earliestTime))
                    .collect(Collectors.toList());
        }

        if (latestArrival != null) {
            LocalTime latestTime = LocalTime.parse(latestArrival);
            flights = flights.stream()
                    .filter(flight -> flight.getArrivalTime().toLocalTime().isBefore(latestTime) || 
                                    flight.getArrivalTime().toLocalTime().equals(latestTime))
                    .collect(Collectors.toList());
        }

        // Apply sorting
        if (sortBy != null && !sortBy.isEmpty()) {
            switch (sortBy.toLowerCase()) {
                case "price":
                    flights.sort(Comparator.comparing(Flight::getPrice));
                    break;
                case "duration":
                    flights.sort(Comparator.comparing(Flight::getDuration));
                    break;
                case "departuretime":
                case "departure":
                    flights.sort(Comparator.comparing(Flight::getDepartureTime));
                    break;
                case "arrivaltime":
                case "arrival":
                    flights.sort(Comparator.comparing(Flight::getArrivalTime));
                    break;
                case "airline":
                    flights.sort(Comparator.comparing(Flight::getAirline));
                    break;
            }
        }

        return flights;
    }

    public List<Flight> getAllFlights() {
        List<Flight> allFlights = flightRepository.findAll();
        // Filter out flights with null airports to prevent NullPointerException
        return allFlights.stream()
                .filter(flight -> flight.getDepartureAirport() != null && flight.getArrivalAirport() != null)
                .collect(Collectors.toList());
    }

    public Flight getFlightById(Long flightId) {
        return flightRepository.findById(flightId)
            .orElseThrow(() -> new RuntimeException("Flight not found with ID: " + flightId));
    }

    // Legacy method for backward compatibility
    public List<Flight> searchFlights(String departureAirportCode, String arrivalAirportCode, LocalDate departureDate, String sortBy, String airline) {
        return searchFlights(departureAirportCode, arrivalAirportCode, departureDate, 1, sortBy, airline, null, null, null, null, null);
    }
}
