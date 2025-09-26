# Flight-System Backend

Spring Boot backend for flight booking system with PostgreSQL database.

## Features
- Flight search functionality
- Passenger details collection with PassengerDTO
- Booking management with database persistence
- REST API endpoints for frontend integration

## Technologies
- Spring Boot 3.5.6
- PostgreSQL 17.6
- JPA/Hibernate
- Gradle

## API Endpoints
- `GET /api/flights/search` - Search flights
- `POST /api/bookings/preview` - Preview booking
- `POST /api/bookings` - Create booking
- `GET /api/bookings/{id}` - Get booking details

## Setup
1. Configure PostgreSQL database
2. Update `application.properties`
3. Run `./gradlew bootRun`

Server runs on http://localhost:8080