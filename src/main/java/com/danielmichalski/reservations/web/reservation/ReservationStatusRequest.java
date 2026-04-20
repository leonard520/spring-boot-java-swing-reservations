package com.danielmichalski.reservations.web.reservation;

import com.danielmichalski.reservations.domain.reservation.entity.ReservationStatusEntity;
import jakarta.validation.constraints.NotBlank;

public record ReservationStatusRequest(
        @NotBlank String status
) {
    public ReservationStatusEntity toEntity() {
        return new ReservationStatusEntity(status);
    }
}
