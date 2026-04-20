package com.danielmichalski.reservations.web.client;

import com.danielmichalski.reservations.domain.client.entity.ClientEntity;
import com.danielmichalski.reservations.web.address.AddressResponse;

public record ClientResponse(
        Long id,
        String name,
        String surname,
        String pesel,
        String phoneNumber,
        String email,
        AddressResponse address
) {
    public static ClientResponse from(ClientEntity entity) {
        return new ClientResponse(
                entity.getId(),
                entity.getName(),
                entity.getSurname(),
                entity.getPesel(),
                entity.getPhoneNumber(),
                entity.getEmail(),
                AddressResponse.from(entity.getAddress())
        );
    }
}
