package com.flightbooking.dto;

import jakarta.validation.constraints.*;

public class UserLoginDTO {
    
    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid email address")
    private String userEmail;
    
    @NotBlank(message = "Password is required")
    private String userPassword;
    
    // Constructors
    public UserLoginDTO() {}
    
    public UserLoginDTO(String userEmail, String userPassword) {
        this.userEmail = userEmail;
        this.userPassword = userPassword;
    }
    
    // Getters and Setters
    public String getUserEmail() {
        return userEmail;
    }
    
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }
    
    public String getUserPassword() {
        return userPassword;
    }
    
    public void setUserPassword(String userPassword) {
        this.userPassword = userPassword;
    }
    
    @Override
    public String toString() {
        return "UserLoginDTO{" +
                "userEmail='" + userEmail + '\'' +
                '}';
    }
}