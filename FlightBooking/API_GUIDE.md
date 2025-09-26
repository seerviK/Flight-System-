# Enhanced Flight Booking System API Guide

## Overview
This document describes the complete flight booking system with MakeMyTrip-like functionality.

## API Endpoints

### 1. Flight Search
**Endpoint:** `GET /api/flights/search`

**Description:** Search for available flights with comprehensive filtering options.

**Parameters:**
- `departureAirportCode` (required): Source airport code (e.g., "DEL")
- `arrivalAirportCode` (required): Destination airport code (e.g., "BOM")
- `departureDate` (required): Date in YYYY-MM-DD format (e.g., "2025-10-26")
- `passengers` (optional, default=1): Number of passengers
- `sortBy` (optional): Sort criteria - "price", "duration", "departure", "arrival", "airline"
- `airline` (optional): Filter by specific airline
- `minPrice` (optional): Minimum price filter
- `maxPrice` (optional): Maximum price filter
- `maxDuration` (optional): Maximum duration in minutes
- `earliestDeparture` (optional): Earliest departure time in HH:MM format
- `latestArrival` (optional): Latest arrival time in HH:MM format

**Example Request:**
```
GET /api/flights/search?departureAirportCode=DEL&arrivalAirportCode=BOM&departureDate=2025-10-26&passengers=2&sortBy=price&maxPrice=6000
```

**Response:**
```json
[
  {
    "id": 1,
    "airline": "IndiGo",
    "flightNumber": "6E432",
    "departureAirport": {
      "id": 6,
      "code": "DEL",
      "name": "Indira Gandhi International Airport",
      "city": "Delhi"
    },
    "arrivalAirport": {
      "id": 7,
      "code": "BOM",
      "name": "Chhatrapati Shivaji Maharaj International Airport",
      "city": "Mumbai"
    },
    "departureTime": "2025-10-26T06:00:00",
    "arrivalTime": "2025-10-26T08:15:00",
    "price": 4500.00,
    "duration": 135
  }
]
```

### 2. Booking Preview
**Endpoint:** `POST /api/bookings/preview`

**Description:** Preview booking details before final confirmation, including total price calculation.

**Request Body:**
```json
{
  "flightId": 1,
  "passengers": [
    {
      "firstName": "John",
      "lastName": "Doe",
      "age": 30
    },
    {
      "firstName": "Jane",
      "lastName": "Doe",
      "age": 28
    }
  ],
  "contactEmail": "john.doe@example.com",
  "contactPhone": "+91-9876543210"
}
```

**Response:**
```json
{
  "flight": {
    "id": 1,
    "airline": "IndiGo",
    "flightNumber": "6E432",
    "departureAirport": {
      "code": "DEL",
      "name": "Indira Gandhi International Airport",
      "city": "Delhi"
    },
    "arrivalAirport": {
      "code": "BOM", 
      "name": "Chhatrapati Shivaji Maharaj International Airport",
      "city": "Mumbai"
    },
    "departureTime": "2025-10-26T06:00:00",
    "arrivalTime": "2025-10-26T08:15:00",
    "price": 4500.00,
    "duration": 135
  },
  "passengers": [
    {
      "firstName": "John",
      "lastName": "Doe", 
      "age": 30
    },
    {
      "firstName": "Jane",
      "lastName": "Doe",
      "age": 28
    }
  ],
  "contactEmail": "john.doe@example.com",
  "contactPhone": "+91-9876543210",
  "numberOfPassengers": 2,
  "totalPrice": 9000.00
}
```

### 3. Create Booking
**Endpoint:** `POST /api/bookings`

**Description:** Create final booking after preview confirmation.

**Request Body:** Same as preview endpoint

**Response:**
```json
{
  "id": 3,
  "flight": {
    "id": 1,
    "airline": "IndiGo",
    "flightNumber": "6E432",
    "departureAirport": {
      "code": "DEL",
      "name": "Indira Gandhi International Airport", 
      "city": "Delhi"
    },
    "arrivalAirport": {
      "code": "BOM",
      "name": "Chhatrapati Shivaji Maharaj International Airport",
      "city": "Mumbai"
    },
    "departureTime": "2025-10-26T06:00:00",
    "arrivalTime": "2025-10-26T08:15:00",
    "price": 4500.00,
    "duration": 135
  },
  "bookingTime": "2025-09-25T20:45:22.370722",
  "contactEmail": "john.doe@example.com",
  "contactPhone": "+91-9876543210",
  "passengers": [
    {
      "id": 3,
      "firstName": "John",
      "lastName": "Doe",
      "age": 30
    },
    {
      "id": 4,
      "firstName": "Jane", 
      "lastName": "Doe",
      "age": 28
    }
  ]
}
```

### 4. Get Booking Details
**Endpoint:** `GET /api/bookings/{bookingId}`

**Description:** Retrieve booking details by booking ID.

**Response:** Same as create booking response

## Available Sample Data

### Airports:
- **DEL** - Indira Gandhi International Airport, Delhi
- **BOM** - Chhatrapati Shivaji Maharaj International Airport, Mumbai  
- **BLR** - Kempegowda International Airport, Bangalore
- **JFK** - John F. Kennedy International Airport, New York
- **LAX** - Los Angeles International Airport, Los Angeles
- **LHR** - Heathrow Airport, London
- **CDG** - Charles de Gaulle Airport, Paris
- **HND** - Haneda Airport, Tokyo

### Sample Flights:
- **DEL → BOM**: IndiGo, Air India, Vistara (₹4,500 - ₹7,800)
- **DEL → BLR**: IndiGo, SpiceJet (₹4,800 - ₹5,200)  
- **BOM → BLR**: IndiGo (₹3,800)
- **JFK → LAX**: Delta, United ($350 - $375)

## User Flow

1. **Search Flights**: Use flight search endpoint with source, destination, date, and passenger count
2. **Filter Results**: Apply filters for price, duration, time, or airline preferences  
3. **Select Flight**: Choose a flight from search results
4. **Preview Booking**: Use booking preview to see total cost and details
5. **Enter Passenger Details**: Provide passenger information and contact details
6. **Confirm Booking**: Create final booking (ready for payment integration)
7. **View Booking**: Retrieve booking details anytime using booking ID

## Error Handling

All endpoints return appropriate HTTP status codes:
- **200 OK**: Successful operation
- **201 Created**: Booking successfully created
- **400 Bad Request**: Invalid input data
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

Error responses include descriptive messages:
```json
{
  "error": "Flight not found with ID: 999"
}
```

## Validation Rules

- All passenger fields (firstName, lastName, age) are required
- Age must be greater than 0
- Contact email and phone are required
- At least one passenger is required for booking
- Flight must exist and be available for the selected date