package com.flightbooking.repository;

import com.flightbooking.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    /**
     * Find user by email address
     * @param email The email address to search for
     * @return Optional containing the user if found
     */
    Optional<User> findByUserEmail(String email);
    
    /**
     * Check if email already exists
     * @param email The email to check
     * @return true if email exists, false otherwise
     */
    boolean existsByUserEmail(String email);
    
    /**
     * Find user by mobile number
     * @param mobileNumber The mobile number to search for
     * @return Optional containing the user if found
     */
    Optional<User> findByUserMobileNumber(String mobileNumber);
    
    /**
     * Check if mobile number already exists
     * @param mobileNumber The mobile number to check
     * @return true if mobile number exists, false otherwise
     */
    boolean existsByUserMobileNumber(String mobileNumber);
    
    /**
     * Find user by email and password (for login)
     * @param email The user's email
     * @param password The user's password
     * @return Optional containing the user if credentials match
     */
    @Query("SELECT u FROM User u WHERE u.userEmail = :email AND u.userPassword = :password")
    Optional<User> findByUserEmailAndUserPassword(@Param("email") String email, @Param("password") String password);
    
    /**
     * Find users by name (case-insensitive search)
     * @param name The name to search for
     * @return List of users matching the name pattern
     */
    @Query("SELECT u FROM User u WHERE LOWER(u.userName) LIKE LOWER(CONCAT('%', :name, '%'))")
    java.util.List<User> findByUserNameContainingIgnoreCase(@Param("name") String name);
}