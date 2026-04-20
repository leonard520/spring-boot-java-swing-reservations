package com.danielmichalski.reservations.web.payment;

import java.time.LocalDate;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PaymentRequest(
        @NotNull Long paymentMethodId,
        @NotNull @Min(1) Long value,
        @NotNull LocalDate dateOfPayment
) {}
