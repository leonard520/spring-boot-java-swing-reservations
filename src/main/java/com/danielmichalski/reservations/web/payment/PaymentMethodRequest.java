package com.danielmichalski.reservations.web.payment;

import com.danielmichalski.reservations.domain.payment.entity.PaymentMethodEntity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PaymentMethodRequest(
        @NotBlank @Size(max = 50) String name
) {
    public PaymentMethodEntity toEntity() {
        return new PaymentMethodEntity(name);
    }
}
