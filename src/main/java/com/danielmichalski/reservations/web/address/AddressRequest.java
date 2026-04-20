package com.danielmichalski.reservations.web.address;

import com.danielmichalski.reservations.domain.address.entity.AddressEntity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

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
