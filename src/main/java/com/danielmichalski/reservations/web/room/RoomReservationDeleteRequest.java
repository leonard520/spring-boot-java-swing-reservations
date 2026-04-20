package com.danielmichalski.reservations.web.room;

import jakarta.validation.constraints.NotNull;

public record RoomReservationDeleteRequest(
        @NotNull Long roomId,
        @NotNull Long reservationId
) {}
