
package com.flightbooking.service;

import com.flightbooking.dto.BookingPreview;
import com.flightbooking.dto.BookingRequest;
import com.flightbooking.model.Booking;
import com.flightbooking.model.Flight;
import com.flightbooking.model.Passenger;
import com.flightbooking.model.User;
import com.flightbooking.repository.BookingRepository;
import com.flightbooking.repository.FlightRepository;
import com.flightbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private FlightRepository flightRepository;
    
    @Autowired
    private UserRepository userRepository;

    public BookingPreview createBookingPreview(BookingRequest bookingRequest) {
        Flight flight = flightRepository.findById(bookingRequest.getFlightId())
                .orElseThrow(() -> new RuntimeException("Flight not found"));
        
        // Convert PassengerDTO to Passenger entities for preview
        List<Passenger> passengers = bookingRequest.getPassengers().stream()
                .map(passengerDTO -> {
                    Passenger passenger = new Passenger();
                    passenger.setFirstName(passengerDTO.getFirstName());
                    passenger.setLastName(passengerDTO.getLastName());
                    passenger.setAge(passengerDTO.getAge());
                    return passenger;
                })
                .collect(Collectors.toList());
        
        return new BookingPreview(
                flight,
                passengers,
                bookingRequest.getContactEmail(),
                bookingRequest.getContactPhone()
        );
    }

    public Booking createBooking(BookingRequest bookingRequest) {
        System.out.println("BookingService: Creating booking from BookingRequest for flight ID: " + bookingRequest.getFlightId());
        
        // Convert PassengerDTO to Passenger entities
        List<Passenger> passengers = bookingRequest.getPassengers().stream()
                .map(passengerDTO -> {
                    Passenger passenger = new Passenger();
                    passenger.setFirstName(passengerDTO.getFirstName());
                    passenger.setLastName(passengerDTO.getLastName());
                    passenger.setAge(passengerDTO.getAge());
                    return passenger;
                })
                .collect(Collectors.toList());
        
        return createBooking(bookingRequest.getFlightId(), passengers, 
                           bookingRequest.getContactEmail(), bookingRequest.getContactPhone());
    }
    
    /**
     * Create booking with user association
     */
    public Booking createBookingForUser(Long userId, BookingRequest bookingRequest) {
        System.out.println("BookingService: Creating booking for user ID: " + userId + ", flight ID: " + bookingRequest.getFlightId());
        
        // Find user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        
        // Convert PassengerDTO to Passenger entities
        List<Passenger> passengers = bookingRequest.getPassengers().stream()
                .map(passengerDTO -> {
                    Passenger passenger = new Passenger();
                    passenger.setFirstName(passengerDTO.getFirstName());
                    passenger.setLastName(passengerDTO.getLastName());
                    passenger.setAge(passengerDTO.getAge());
                    return passenger;
                })
                .collect(Collectors.toList());
        
        return createBookingForUser(userId, bookingRequest.getFlightId(), passengers, 
                                  bookingRequest.getContactEmail(), bookingRequest.getContactPhone());
    }

    public Booking createBooking(Long flightId, List<Passenger> passengers, String contactEmail, String contactPhone) {
        System.out.println("BookingService: Creating booking for flight ID: " + flightId);
        
        Flight flight = flightRepository.findById(flightId)
            .orElseThrow(() -> new RuntimeException("Flight not found with ID: " + flightId));

        System.out.println("BookingService: Flight found - " + flight.getFlightNumber() + " from " + 
                          flight.getDepartureAirport().getCode() + " to " + flight.getArrivalAirport().getCode());

        // Validate input data (same as preview)
        if (passengers == null || passengers.isEmpty()) {
            throw new RuntimeException("At least one passenger is required");
        }

        System.out.println("BookingService: Validating " + passengers.size() + " passengers");
        for (Passenger passenger : passengers) {
            if (passenger.getFirstName() == null || passenger.getFirstName().trim().isEmpty()) {
                throw new RuntimeException("Passenger first name is required");
            }
            if (passenger.getLastName() == null || passenger.getLastName().trim().isEmpty()) {
                throw new RuntimeException("Passenger last name is required");
            }
            if (passenger.getAge() <= 0) {
                throw new RuntimeException("Passenger age must be greater than 0");
            }
            System.out.println("BookingService: Passenger validated - " + passenger.getFirstName() + " " + passenger.getLastName());
        }

        if (contactEmail == null || contactEmail.trim().isEmpty()) {
            throw new RuntimeException("Contact email is required");
        }
        if (contactPhone == null || contactPhone.trim().isEmpty()) {
            throw new RuntimeException("Contact phone is required");
        }

        System.out.println("BookingService: Contact details validated - " + contactEmail + ", " + contactPhone);

        Booking booking = new Booking();
        booking.setFlight(flight);
        booking.setBookingTime(LocalDateTime.now());
        booking.setContactEmail(contactEmail);
        booking.setContactPhone(contactPhone);

        for (Passenger passenger : passengers) {
            passenger.setBooking(booking);
        }
        booking.setPassengers(passengers);

        System.out.println("BookingService: About to save booking...");
        Booking savedBooking = bookingRepository.save(booking);
        System.out.println("BookingService: Booking saved with ID: " + savedBooking.getId());
        
        return savedBooking;
    }
    
    /**
     * Create booking with user association - detailed method
     */
    public Booking createBookingForUser(Long userId, Long flightId, List<Passenger> passengers, String contactEmail, String contactPhone) {
        System.out.println("BookingService: Creating booking for user ID: " + userId + ", flight ID: " + flightId);
        
        // Find user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        
        Flight flight = flightRepository.findById(flightId)
            .orElseThrow(() -> new RuntimeException("Flight not found with ID: " + flightId));

        System.out.println("BookingService: User and flight found - " + user.getUserName() + ", flight " + flight.getFlightNumber());

        // Validate input data
        if (passengers == null || passengers.isEmpty()) {
            throw new RuntimeException("At least one passenger is required");
        }

        for (Passenger passenger : passengers) {
            if (passenger.getFirstName() == null || passenger.getFirstName().trim().isEmpty()) {
                throw new RuntimeException("Passenger first name is required");
            }
            if (passenger.getLastName() == null || passenger.getLastName().trim().isEmpty()) {
                throw new RuntimeException("Passenger last name is required");
            }
            if (passenger.getAge() <= 0) {
                throw new RuntimeException("Passenger age must be greater than 0");
            }
        }

        if (contactEmail == null || contactEmail.trim().isEmpty()) {
            throw new RuntimeException("Contact email is required");
        }
        if (contactPhone == null || contactPhone.trim().isEmpty()) {
            throw new RuntimeException("Contact phone is required");
        }

        Booking booking = new Booking();
        booking.setUser(user);  // Associate with user
        booking.setFlight(flight);
        booking.setBookingTime(LocalDateTime.now());
        booking.setContactEmail(contactEmail);
        booking.setContactPhone(contactPhone);

        for (Passenger passenger : passengers) {
            passenger.setBooking(booking);
        }
        booking.setPassengers(passengers);

        System.out.println("BookingService: About to save user booking...");
        Booking savedBooking = bookingRepository.save(booking);
        System.out.println("BookingService: User booking saved with ID: " + savedBooking.getId());
        
        return savedBooking;
    }

    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found with ID: " + bookingId));
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
    
    /**
     * Get all bookings for a specific user
     */
    public List<Booking> getBookingsByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        return user.getBookings();
    }
}
