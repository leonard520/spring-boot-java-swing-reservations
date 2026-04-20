package com.danielmichalski.reservations.web.reservation;

import java.time.LocalDate;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ReservationRequest(
        @NotNull Long reservationStatusId,
        @NotNull Long paymentId,
        @NotNull Long clientId,
        @NotNull LocalDate fromDate,
        @NotNull LocalDate toDate,
        @NotNull @Min(1) Long amount
) {
    @AssertTrue(message = "fromDate must be before toDate")
    boolean isDateRangeValid() {
        return fromDate == null || toDate == null || fromDate.isBefore(toDate);
    }
}
