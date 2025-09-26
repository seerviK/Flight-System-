package com.flightbooking.controller;

import com.flightbooking.dto.UserLoginDTO;
import com.flightbooking.dto.UserRegistrationDTO;
import com.flightbooking.model.User;
import com.flightbooking.service.UserService;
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
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    /**
     * Register a new user
     */
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> registerUser(@Valid @RequestBody UserRegistrationDTO registrationDTO, 
                                                           BindingResult bindingResult) {
        Map<String, Object> response = new HashMap<>();
        
        // Handle validation errors
        if (bindingResult.hasErrors()) {
            StringBuilder errorMessage = new StringBuilder();
            for (FieldError error : bindingResult.getFieldErrors()) {
                if (errorMessage.length() > 0) {
                    errorMessage.append("; ");
                }
                errorMessage.append(error.getDefaultMessage());
            }
            response.put("success", false);
            response.put("message", errorMessage.toString());
            return ResponseEntity.badRequest().body(response);
        }
        
        try {
            User user = userService.registerUser(registrationDTO);
            
            // Create user info for response (without password)
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("userId", user.getUserId());
            userInfo.put("userName", user.getUserName());
            userInfo.put("userEmail", user.getUserEmail());
            userInfo.put("userMobileNumber", user.getUserMobileNumber());
            
            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("user", userInfo);
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * User login
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> loginUser(@Valid @RequestBody UserLoginDTO loginDTO,
                                                        BindingResult bindingResult) {
        Map<String, Object> response = new HashMap<>();
        
        // Handle validation errors
        if (bindingResult.hasErrors()) {
            StringBuilder errorMessage = new StringBuilder();
            for (FieldError error : bindingResult.getFieldErrors()) {
                if (errorMessage.length() > 0) {
                    errorMessage.append("; ");
                }
                errorMessage.append(error.getDefaultMessage());
            }
            response.put("success", false);
            response.put("message", errorMessage.toString());
            return ResponseEntity.badRequest().body(response);
        }
        
        try {
            User user = userService.authenticateUser(loginDTO);
            
            // Create user info for response (without password)
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("userId", user.getUserId());
            userInfo.put("userName", user.getUserName());
            userInfo.put("userEmail", user.getUserEmail());
            userInfo.put("userMobileNumber", user.getUserMobileNumber());
            
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("user", userInfo);
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Login failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * Get user profile by ID
     */
    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUserProfile(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            User user = userService.findUserById(userId);
            
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("userId", user.getUserId());
            userInfo.put("userName", user.getUserName());
            userInfo.put("userEmail", user.getUserEmail());
            userInfo.put("userMobileNumber", user.getUserMobileNumber());
            userInfo.put("createdAt", user.getCreatedAt());
            
            response.put("success", true);
            response.put("user", userInfo);
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
    
    /**
     * Update user profile
     */
    @PutMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> updateUserProfile(
            @PathVariable Long userId, 
            @RequestBody UserRegistrationDTO updateDTO) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            User user = userService.updateUser(userId, updateDTO);
            
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("userId", user.getUserId());
            userInfo.put("userName", user.getUserName());
            userInfo.put("userEmail", user.getUserEmail());
            userInfo.put("userMobileNumber", user.getUserMobileNumber());
            
            response.put("success", true);
            response.put("message", "Profile updated successfully");
            response.put("user", userInfo);
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}