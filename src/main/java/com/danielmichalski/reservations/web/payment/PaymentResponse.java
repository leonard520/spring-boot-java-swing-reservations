package com.danielmichalski.reservations.web.payment;

import com.danielmichalski.reservations.domain.payment.entity.PaymentEntity;
import com.danielmichalski.reservations.web.config.DateConverter;

public record PaymentResponse(
        Long id,
        PaymentMethodResponse paymentMethod,
        Long value,
        java.time.LocalDate dateOfPayment
) {
    public static PaymentResponse from(PaymentEntity entity) {
        return new PaymentResponse(
                entity.getId(),
                PaymentMethodResponse.from(entity.getPaymentMethod()),
                entity.getValue(),
                DateConverter.toLocalDate(entity.getDateOfPayment())
        );
    }
}
