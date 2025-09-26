package com.flightbooking.dto;

import com.flightbooking.model.Flight;
import com.flightbooking.model.Passenger;

import java.math.BigDecimal;
import java.util.List;

public class BookingPreview {
    
    private Flight flight;
    private List<Passenger> passengers;
    private String contactEmail;
    private String contactPhone;
    private BigDecimal totalPrice;
    private int numberOfPassengers;

    public BookingPreview() {}

    public BookingPreview(Flight flight, List<Passenger> passengers, String contactEmail, String contactPhone) {
        this.flight = flight;
        this.passengers = passengers;
        this.contactEmail = contactEmail;
        this.contactPhone = contactPhone;
        this.numberOfPassengers = passengers.size();
        this.totalPrice = flight.getPrice().multiply(BigDecimal.valueOf(passengers.size()));
    }

    // Getters and Setters
    public Flight getFlight() {
        return flight;
    }

    public void setFlight(Flight flight) {
        this.flight = flight;
    }

    public List<Passenger> getPassengers() {
        return passengers;
    }

    public void setPassengers(List<Passenger> passengers) {
        this.passengers = passengers;
        if (passengers != null && flight != null) {
            this.numberOfPassengers = passengers.size();
            this.totalPrice = flight.getPrice().multiply(BigDecimal.valueOf(passengers.size()));
        }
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

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(BigDecimal totalPrice) {
        this.totalPrice = totalPrice;
    }

    public int getNumberOfPassengers() {
        return numberOfPassengers;
    }

    public void setNumberOfPassengers(int numberOfPassengers) {
        this.numberOfPassengers = numberOfPassengers;
    }
}