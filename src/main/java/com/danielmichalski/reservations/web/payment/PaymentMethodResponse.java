package com.danielmichalski.reservations.web.payment;

import com.danielmichalski.reservations.domain.payment.entity.PaymentMethodEntity;

public record PaymentMethodResponse(Long id, String name) {
    public static PaymentMethodResponse from(PaymentMethodEntity entity) {
        return new PaymentMethodResponse(entity.getId(), entity.getName());
    }
}
