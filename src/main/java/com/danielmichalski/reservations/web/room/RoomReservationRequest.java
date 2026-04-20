package com.danielmichalski.reservations.web.room;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record RoomReservationRequest(
        @NotNull Long roomId,
        @NotNull Long reservationId,
        @NotNull @Min(1) Integer roomPrice
) {}
