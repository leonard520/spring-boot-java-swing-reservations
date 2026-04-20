package com.danielmichalski.reservations.web.reservation;

import java.time.LocalDate;

import com.danielmichalski.reservations.domain.reservation.entity.ReservationEntity;
import com.danielmichalski.reservations.web.client.ClientResponse;
import com.danielmichalski.reservations.web.config.DateConverter;
import com.danielmichalski.reservations.web.payment.PaymentResponse;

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
    public static ReservationResponse from(ReservationEntity entity) {
        return new ReservationResponse(
                entity.getId(),
                ReservationStatusResponse.from(entity.getReservationStatus()),
                PaymentResponse.from(entity.getPayment()),
                ClientResponse.from(entity.getClient()),
                DateConverter.toLocalDate(entity.getFromDate()),
                DateConverter.toLocalDate(entity.getToDate()),
                DateConverter.toLocalDate(entity.getReservationDate()),
                entity.getAmount()
        );
    }
}
