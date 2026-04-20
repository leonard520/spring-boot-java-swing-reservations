package com.danielmichalski.reservations.web.rate;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record RateRequest(
        @NotNull Long roomId,
        @NotNull Long roomTypeId,
        @NotNull @Min(1) Long defaultRate
) {}
