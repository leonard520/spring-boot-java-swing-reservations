package com.danielmichalski.reservations.web.report;

import com.danielmichalski.reservations.domain.payment.dto.PaymentMethodCountDto;

public record PaymentMethodCountResponse(String name, long count) {
    public static PaymentMethodCountResponse from(PaymentMethodCountDto dto) {
        return new PaymentMethodCountResponse(dto.name(), dto.count());
    }
}
