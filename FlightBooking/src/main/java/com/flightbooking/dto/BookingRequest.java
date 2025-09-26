
package com.flightbooking.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public class BookingRequest {

    @NotNull(message = "Flight ID is required")
    @Positive(message = "Flight ID must be a positive number")
    private Long flightId;
    
    private Long userId; // Optional: for authenticated user bookings
    
    @NotNull(message = "At least one passenger is required")
    @NotEmpty(message = "At least one passenger is required")
    @Valid
    private List<PassengerDTO> passengers;
    
    @NotBlank(message = "Contact email is required")
    @Email(message = "Please enter a valid email address")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    private String contactEmail;
    
    @NotBlank(message = "Contact phone number is required")
    @Pattern(regexp = "^[+]?[\\d\\s\\-()]+$", message = "Please enter a valid phone number")
    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String contactPhone;

    // Getters and Setters

    public Long getFlightId() {
        return flightId;
    }

    public void setFlightId(Long flightId) {
        this.flightId = flightId;
    }

    public List<PassengerDTO> getPassengers() {
        return passengers;
    }

    public void setPassengers(List<PassengerDTO> passengers) {
        this.passengers = passengers;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }
    
    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
