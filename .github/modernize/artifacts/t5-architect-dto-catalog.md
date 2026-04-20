# DTO Catalog

Complete type definitions for all request/response DTOs. Java (backend) and TypeScript (frontend) definitions are paired.

---

## 1. Address

### Java

```java
// AddressRequest.java
public record AddressRequest(
    @NotBlank @Size(max = 100) String street,
    @NotBlank @Size(max = 10) String houseNumber,
    @NotBlank @Size(max = 10) String flatNumber,
    @NotBlank @Size(max = 50) String city,
    @NotBlank @Size(max = 10) String postalCode
) {
    public AddressEntity toEntity() {
        return new AddressEntity(street, houseNumber, flatNumber, city, postalCode);
    }
}

// AddressResponse.java
public record AddressResponse(
    Long id, String street, String houseNumber,
    String flatNumber, String city, String postalCode
) {
    public static AddressResponse from(AddressEntity e) {
        return new AddressResponse(e.getId(), e.getStreet(), e.getHouseNumber(),
            e.getFlatNumber(), e.getCity(), e.getPostalCode());
    }
}
```

### TypeScript

```typescript
// address.model.ts
export interface AddressRequest {
  street: string;
  houseNumber: string;
  flatNumber: string;
  city: string;
  postalCode: string;
}

export interface AddressResponse {
  id: number;
  street: string;
  houseNumber: string;
  flatNumber: string;
  city: string;
  postalCode: string;
}
```

---

## 2. Client

### Java

```java
// ClientRequest.java
public record ClientRequest(
    @NotBlank @Size(max = 50) String name,
    @NotBlank @Size(max = 50) String surname,
    @NotBlank @Size(min = 11, max = 11) String pesel,
    @NotBlank @Size(max = 20) String phoneNumber,
    @NotBlank @Size(max = 30) String email,
    @NotNull Long addressId
) {}

// ClientResponse.java
public record ClientResponse(
    Long id, String name, String surname, String pesel,
    String phoneNumber, String email, AddressResponse address
) {
    public static ClientResponse from(ClientEntity e) {
        return new ClientResponse(e.getId(), e.getName(), e.getSurname(),
            e.getPesel(), e.getPhoneNumber(), e.getEmail(),
            AddressResponse.from(e.getAddress()));
    }
}
```

### TypeScript

```typescript
// client.model.ts
export interface ClientRequest {
  name: string;
  surname: string;
  pesel: string;
  phoneNumber: string;
  email: string;
  addressId: number;
}

export interface ClientResponse {
  id: number;
  name: string;
  surname: string;
  pesel: string;
  phoneNumber: string;
  email: string;
  address: AddressResponse;
}
```

---

## 3. Reservation Status

### Java

```java
// ReservationStatusRequest.java
public record ReservationStatusRequest(
    @NotBlank String status
) {
    public ReservationStatusEntity toEntity() {
        return new ReservationStatusEntity(status);
    }
}

// ReservationStatusResponse.java
public record ReservationStatusResponse(Long id, String status) {
    public static ReservationStatusResponse from(ReservationStatusEntity e) {
        return new ReservationStatusResponse(e.getId(), e.getStatus());
    }
}
```

### TypeScript

```typescript
export interface ReservationStatusRequest { status: string; }
export interface ReservationStatusResponse { id: number; status: string; }
```

---

## 4. Payment Method

### Java

```java
// PaymentMethodRequest.java
public record PaymentMethodRequest(
    @NotBlank @Size(max = 50) String name
) {
    public PaymentMethodEntity toEntity() {
        return new PaymentMethodEntity(name);
    }
}

// PaymentMethodResponse.java
public record PaymentMethodResponse(Long id, String name) {
    public static PaymentMethodResponse from(PaymentMethodEntity e) {
        return new PaymentMethodResponse(e.getId(), e.getName());
    }
}
```

### TypeScript

```typescript
export interface PaymentMethodRequest { name: string; }
export interface PaymentMethodResponse { id: number; name: string; }
```

---

## 5. Payment

### Java

```java
// PaymentRequest.java
public record PaymentRequest(
    @NotNull Long paymentMethodId,
    @NotNull @Min(1) Long value,
    @NotNull LocalDate dateOfPayment
) {}

// PaymentResponse.java
public record PaymentResponse(
    Long id, PaymentMethodResponse paymentMethod,
    Long value, LocalDate dateOfPayment
) {
    public static PaymentResponse from(PaymentEntity e) {
        return new PaymentResponse(e.getId(),
            PaymentMethodResponse.from(e.getPaymentMethod()),
            e.getValue(),
            // Convert java.util.Date → LocalDate
            e.getDateOfPayment().toInstant().atZone(ZoneId.systemDefault()).toLocalDate());
    }
}
```

### TypeScript

```typescript
export interface PaymentRequest {
  paymentMethodId: number;
  value: number;
  dateOfPayment: string; // ISO date: "YYYY-MM-DD"
}

export interface PaymentResponse {
  id: number;
  paymentMethod: PaymentMethodResponse;
  value: number;
  dateOfPayment: string;
}
```

---

## 6. Reservation

### Java

```java
// ReservationRequest.java
public record ReservationRequest(
    @NotNull Long reservationStatusId,
    @NotNull Long paymentId,
    @NotNull Long clientId,
    @NotNull LocalDate fromDate,
    @NotNull LocalDate toDate,
    @NotNull @Min(1) Long amount
) {}
// Note: reservationDate auto-set by controller to LocalDate.now()

// ReservationResponse.java
public record ReservationResponse(
    Long id,
    ReservationStatusResponse reservationStatus,
    PaymentResponse payment,
    ClientResponse client,
    LocalDate fromDate,
    LocalDate toDate,
    LocalDate reservationDate,
    Long amount
) {
    public static ReservationResponse from(ReservationEntity e) {
        return new ReservationResponse(e.getId(),
            ReservationStatusResponse.from(e.getReservationStatus()),
            PaymentResponse.from(e.getPayment()),
            ClientResponse.from(e.getClient()),
            toLocalDate(e.getFromDate()),
            toLocalDate(e.getToDate()),
            toLocalDate(e.getReservationDate()),
            e.getAmount());
    }
    
    private static LocalDate toLocalDate(Date d) {
        return d.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
    }
}
```

### TypeScript

```typescript
export interface ReservationRequest {
  reservationStatusId: number;
  paymentId: number;
  clientId: number;
  fromDate: string;   // ISO date
  toDate: string;     // ISO date
  amount: number;
}
// Note: reservationDate is server-generated, not in request

export interface ReservationResponse {
  id: number;
  reservationStatus: ReservationStatusResponse;
  payment: PaymentResponse;
  client: ClientResponse;
  fromDate: string;
  toDate: string;
  reservationDate: string;
  amount: number;
}
```

---

## 7. Room Status

### Java

```java
// RoomStatusRequest.java
public record RoomStatusRequest(
    @NotBlank @Size(max = 100) String status,
    @NotBlank @Size(max = 255) String statusDescription
) {
    public RoomStatusEntity toEntity() {
        return new RoomStatusEntity(status, statusDescription);
    }
}

// RoomStatusResponse.java
public record RoomStatusResponse(Long id, String status, String statusDescription) {
    public static RoomStatusResponse from(RoomStatusEntity e) {
        return new RoomStatusResponse(e.getId(), e.getStatus(), e.getStatusDescription());
    }
}
```

### TypeScript

```typescript
export interface RoomStatusRequest { status: string; statusDescription: string; }
export interface RoomStatusResponse { id: number; status: string; statusDescription: string; }
```

---

## 8. Room Type

### Java

```java
// RoomTypeRequest.java
public record RoomTypeRequest(
    @NotBlank @Size(max = 255) String description,
    @NotNull @Min(1) @Max(10) Integer multiplier
) {
    public RoomTypeEntity toEntity() {
        return new RoomTypeEntity(description, multiplier);
    }
}

// RoomTypeResponse.java
public record RoomTypeResponse(Long id, String description, Integer multiplier) {
    public static RoomTypeResponse from(RoomTypeEntity e) {
        return new RoomTypeResponse(e.getId(), e.getDescription(), e.getMultiplier());
    }
}
```

### TypeScript

```typescript
export interface RoomTypeRequest { description: string; multiplier: number; }
export interface RoomTypeResponse { id: number; description: string; multiplier: number; }
```

---

## 9. Room

### Java

```java
// RoomRequest.java
public record RoomRequest(
    @NotNull Long roomStatusId,
    @NotNull @Min(1) @Max(5) Integer numberOfPeople,
    @NotBlank @Size(max = 255) String description
) {}

// RoomResponse.java
public record RoomResponse(
    Long id, RoomStatusResponse roomStatus,
    Integer numberOfPeople, String description
) {
    public static RoomResponse from(RoomEntity e) {
        return new RoomResponse(e.getId(),
            RoomStatusResponse.from(e.getRoomStatus()),
            e.getNumberOfPeople(), e.getDescription());
    }
}
```

### TypeScript

```typescript
export interface RoomRequest {
  roomStatusId: number;
  numberOfPeople: number;
  description: string;
}

export interface RoomResponse {
  id: number;
  roomStatus: RoomStatusResponse;
  numberOfPeople: number;
  description: string;
}
```

---

## 10. Rate

### Java

```java
// RateRequest.java
public record RateRequest(
    @NotNull Long roomId,
    @NotNull Long roomTypeId,
    @NotNull @Min(1) Long defaultRate
) {}

// RateResponse.java
public record RateResponse(
    Long id,
    RoomResponse room,
    RoomTypeResponse roomType,
    Long defaultRate
) {
    public static RateResponse from(RateEntity e) {
        return new RateResponse(e.getId(),
            RoomResponse.from(e.getRoom()),
            RoomTypeResponse.from(e.getRoomType()),
            e.getDefaultRate());
    }
}
```

### TypeScript

```typescript
export interface RateRequest {
  roomId: number;
  roomTypeId: number;
  defaultRate: number;
}

export interface RateResponse {
  id: number;
  room: RoomResponse;
  roomType: RoomTypeResponse;
  defaultRate: number;
}
```

---

## 11. Room × Reservation

### Java

```java
// RoomReservationRequest.java
public record RoomReservationRequest(
    @NotNull Long roomId,
    @NotNull Long reservationId,
    @NotNull @Min(1) Integer roomPrice
) {}

// RoomReservationDeleteRequest.java
public record RoomReservationDeleteRequest(
    @NotNull Long roomId,
    @NotNull Long reservationId
) {}

// RoomReservationResponse.java
public record RoomReservationResponse(
    Long roomId, Long reservationId,
    RoomSummary room, ReservationSummary reservation,
    Integer roomPrice
) {
    public record RoomSummary(Long id, Integer numberOfPeople, String description) {}
    public record ReservationSummary(Long id, String clientName, LocalDate fromDate, LocalDate toDate) {}

    public static RoomReservationResponse from(RoomXReservationEntity e) {
        RoomEntity r = e.getRoom();
        ReservationEntity res = e.getReservation();
        return new RoomReservationResponse(
            r.getId(), res.getId(),
            new RoomSummary(r.getId(), r.getNumberOfPeople(), r.getDescription()),
            new ReservationSummary(res.getId(),
                res.getClient().getName() + " " + res.getClient().getSurname(),
                toLocalDate(res.getFromDate()), toLocalDate(res.getToDate())),
            e.getRoomPrice());
    }
}
```

### TypeScript

```typescript
export interface RoomReservationRequest {
  roomId: number;
  reservationId: number;
  roomPrice: number;
}

export interface RoomReservationDeleteRequest {
  roomId: number;
  reservationId: number;
}

export interface RoomReservationResponse {
  roomId: number;
  reservationId: number;
  room: { id: number; numberOfPeople: number; description: string };
  reservation: { id: number; clientName: string; fromDate: string; toDate: string };
  roomPrice: number;
}
```

---

## 12. Reports (Response-only)

### Java (reuse existing records or create new ones)

```java
// ClientReservationCountResponse.java
public record ClientReservationCountResponse(String name, String email, long count) {
    public static ClientReservationCountResponse from(ClientReservationCountDto dto) {
        return new ClientReservationCountResponse(dto.name(), dto.email(), dto.count());
    }
}

// PaymentMethodCountResponse.java
public record PaymentMethodCountResponse(String name, long count) {
    public static PaymentMethodCountResponse from(PaymentMethodCountDto dto) {
        return new PaymentMethodCountResponse(dto.name(), dto.count());
    }
}

// RoomStatusCountResponse.java
public record RoomStatusCountResponse(String status, long count) {
    public static RoomStatusCountResponse from(RoomStatusesCountDto dto) {
        return new RoomStatusCountResponse(dto.status(), dto.count());
    }
}
```

### TypeScript

```typescript
export interface ClientReservationCountResponse {
  name: string;
  email: string;
  count: number;
}

export interface PaymentMethodCountResponse {
  name: string;
  count: number;
}

export interface RoomStatusCountResponse {
  status: string;
  count: number;
}
```

---

## Error Response

### Java

```java
// ErrorResponse.java
public record ErrorResponse(
    int status,
    String error,
    String message,
    List<FieldError> errors
) {
    public record FieldError(String field, String message) {}
}
```

### TypeScript

```typescript
export interface ErrorResponse {
  status: number;
  error: string;
  message?: string;
  errors?: FieldError[];
}

export interface FieldError {
  field: string;
  message: string;
}
```
