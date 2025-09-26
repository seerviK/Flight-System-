
package com.flightbooking.controller;

import com.flightbooking.dto.BookingPreview;
import com.flightbooking.dto.BookingRequest;
import com.flightbooking.model.Booking;
import com.flightbooking.service.BookingService;
import com.flightbooking.service.FlightService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:3000") // Allow React app to access this endpoint
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private FlightService flightService;

    @PostMapping("/preview")
    public ResponseEntity<?> previewBooking(@Valid @RequestBody BookingRequest bookingRequest,
                                           BindingResult bindingResult) {
        // Handle validation errors
        if (bindingResult.hasErrors()) {
            Map<String, Object> error = new HashMap<>();
            StringBuilder errorMessage = new StringBuilder();
            for (FieldError fieldError : bindingResult.getFieldErrors()) {
                if (errorMessage.length() > 0) {
                    errorMessage.append("; ");
                }
                errorMessage.append(fieldError.getDefaultMessage());
            }
            error.put("error", errorMessage.toString());
            error.put("success", false);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
        
        try {
            BookingPreview preview = bookingService.createBookingPreview(bookingRequest);
            return ResponseEntity.ok(preview);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@Valid @RequestBody BookingRequest bookingRequest,
                                         BindingResult bindingResult) {
        // Handle validation errors
        if (bindingResult.hasErrors()) {
            Map<String, Object> error = new HashMap<>();
            StringBuilder errorMessage = new StringBuilder();
            for (FieldError fieldError : bindingResult.getFieldErrors()) {
                if (errorMessage.length() > 0) {
                    errorMessage.append("; ");
                }
                errorMessage.append(fieldError.getDefaultMessage());
            }
            error.put("error", errorMessage.toString());
            error.put("success", false);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
        try {
            System.out.println("Creating booking for flight ID: " + bookingRequest.getFlightId());
            System.out.println("User ID: " + bookingRequest.getUserId());
            System.out.println("Passengers count: " + (bookingRequest.getPassengers() != null ? bookingRequest.getPassengers().size() : "null"));
            
            Booking booking;
            if (bookingRequest.getUserId() != null) {
                // Create booking with user association
                booking = bookingService.createBookingForUser(bookingRequest.getUserId(), bookingRequest);
                System.out.println("User booking created successfully with ID: " + booking.getId());
            } else {
                // Create booking without user (guest booking)
                booking = bookingService.createBooking(bookingRequest);
                System.out.println("Guest booking created successfully with ID: " + booking.getId());
            }
            
            return ResponseEntity.status(HttpStatus.CREATED).body(booking);
        } catch (Exception e) {
            System.err.println("Error creating booking: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            error.put("type", e.getClass().getSimpleName());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

        @GetMapping("/{id}")
    public ResponseEntity<Booking> getBookingById(@PathVariable Long id) {
        try {
            Booking booking = bookingService.getBookingById(id);
            return ResponseEntity.ok(booking);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/test-flight/{flightId}")
    public ResponseEntity<?> testFlightExists(@PathVariable Long flightId) {
        try {
            return ResponseEntity.ok(flightService.getFlightById(flightId));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Flight not found with ID: " + flightId);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllBookings() {
        try {
            return ResponseEntity.ok(bookingService.getAllBookings());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error fetching all bookings");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserBookings(@PathVariable Long userId) {
        try {
            return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error fetching user bookings");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
