package com.danielmichalski.reservations.web.room;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RoomRequest(
        @NotNull Long roomStatusId,
        @NotNull @Min(1) @Max(5) Integer numberOfPeople,
        @NotBlank @Size(max = 255) String description
) {}
