package com.flightbooking.service;

import com.flightbooking.dto.UserLoginDTO;
import com.flightbooking.dto.UserRegistrationDTO;
import com.flightbooking.model.User;
import com.flightbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Optional;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * Simple password hashing using SHA-256
     */
    private String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error hashing password", e);
        }
    }
    
    /**
     * Verify password against hash
     */
    private boolean verifyPassword(String password, String hash) {
        return hashPassword(password).equals(hash);
    }
    
    /**
     * Register a new user
     * @param registrationDTO The registration data
     * @return The created user
     * @throws RuntimeException if email already exists
     */
    public User registerUser(UserRegistrationDTO registrationDTO) {
        // Check if email already exists
        if (userRepository.existsByUserEmail(registrationDTO.getUserEmail())) {
            throw new RuntimeException("Email already exists: " + registrationDTO.getUserEmail());
        }
        
        // Check if mobile number already exists
        if (userRepository.existsByUserMobileNumber(registrationDTO.getUserMobileNumber())) {
            throw new RuntimeException("Mobile number already exists: " + registrationDTO.getUserMobileNumber());
        }
        
        // Create new user
        User user = new User();
        user.setUserName(registrationDTO.getUserName());
        user.setUserEmail(registrationDTO.getUserEmail());
        user.setUserMobileNumber(registrationDTO.getUserMobileNumber());
        
        // Encrypt password
        String encryptedPassword = hashPassword(registrationDTO.getUserPassword());
        user.setUserPassword(encryptedPassword);
        
        return userRepository.save(user);
    }
    
    /**
     * Authenticate user login
     * @param loginDTO The login credentials
     * @return The authenticated user
     * @throws RuntimeException if credentials are invalid
     */
    public User authenticateUser(UserLoginDTO loginDTO) {
        Optional<User> userOptional = userRepository.findByUserEmail(loginDTO.getUserEmail());
        
        if (userOptional.isEmpty()) {
            throw new RuntimeException("Invalid email or password");
        }
        
        User user = userOptional.get();
        
        // Check password
        if (!verifyPassword(loginDTO.getUserPassword(), user.getUserPassword())) {
            throw new RuntimeException("Invalid email or password");
        }
        
        return user;
    }
    
    /**
     * Find user by ID
     * @param userId The user ID
     * @return The user if found
     * @throws RuntimeException if user not found
     */
    public User findUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
    }
    
    /**
     * Find user by email
     * @param email The email address
     * @return The user if found
     */
    public Optional<User> findUserByEmail(String email) {
        return userRepository.findByUserEmail(email);
    }
    
    /**
     * Update user profile
     * @param userId The user ID
     * @param registrationDTO Updated user data
     * @return Updated user
     */
    public User updateUser(Long userId, UserRegistrationDTO registrationDTO) {
        User user = findUserById(userId);
        
        user.setUserName(registrationDTO.getUserName());
        user.setUserMobileNumber(registrationDTO.getUserMobileNumber());
        
        // Only update password if provided
        if (registrationDTO.getUserPassword() != null && !registrationDTO.getUserPassword().isEmpty()) {
            String encryptedPassword = hashPassword(registrationDTO.getUserPassword());
            user.setUserPassword(encryptedPassword);
        }
        
        return userRepository.save(user);
    }
}