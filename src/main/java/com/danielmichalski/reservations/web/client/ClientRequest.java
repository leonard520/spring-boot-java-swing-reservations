package com.danielmichalski.reservations.web.client;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ClientRequest(
        @NotBlank @Size(max = 50) String name,
        @NotBlank @Size(max = 50) String surname,
        @NotBlank @Size(min = 11, max = 11) String pesel,
        @NotBlank @Size(max = 20) String phoneNumber,
        @NotBlank @Size(max = 30) String email,
        @NotNull Long addressId
) {}
