package com.danielmichalski.reservations.web.address;

import com.danielmichalski.reservations.domain.address.entity.AddressEntity;

public record AddressResponse(
        Long id,
        String street,
        String houseNumber,
        String flatNumber,
        String city,
        String postalCode
) {
    public static AddressResponse from(AddressEntity entity) {
        return new AddressResponse(
                entity.getId(),
                entity.getStreet(),
                entity.getHouseNumber(),
                entity.getFlatNumber(),
                entity.getCity(),
                entity.getPostalCode()
        );
    }
}
