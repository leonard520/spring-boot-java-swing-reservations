package com.danielmichalski.reservations.web.reservation;

import com.danielmichalski.reservations.domain.reservation.entity.ReservationStatusEntity;

public record ReservationStatusResponse(Long id, String status) {
    public static ReservationStatusResponse from(ReservationStatusEntity entity) {
        return new ReservationStatusResponse(entity.getId(), entity.getStatus());
    }
}
