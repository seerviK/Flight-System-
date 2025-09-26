
package com.flightbooking.repository;

import com.flightbooking.model.Flight;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface FlightRepository extends JpaRepository<Flight, Long> {

    @Query("SELECT f FROM Flight f WHERE f.departureAirport.code = :departureAirportCode AND f.arrivalAirport.code = :arrivalAirportCode AND f.departureTime >= :departureDate")
    List<Flight> searchFlights(@Param("departureAirportCode") String departureAirportCode, @Param("arrivalAirportCode") String arrivalAirportCode, @Param("departureDate") LocalDateTime departureDate);
}
