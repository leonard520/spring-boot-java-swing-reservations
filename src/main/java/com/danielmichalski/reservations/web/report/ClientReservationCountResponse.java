package com.danielmichalski.reservations.web.report;

import com.danielmichalski.reservations.domain.client.dto.ClientReservationCountDto;

public record ClientReservationCountResponse(String name, String email, long count) {
    public static ClientReservationCountResponse from(ClientReservationCountDto dto) {
        return new ClientReservationCountResponse(dto.name(), dto.email(), dto.count());
    }
}
