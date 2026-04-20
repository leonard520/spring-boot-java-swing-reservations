package com.danielmichalski.reservations.web.room;

import com.danielmichalski.reservations.domain.room.entity.RoomTypeEntity;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RoomTypeRequest(
        @NotBlank @Size(max = 255) String description,
        @NotNull @Min(1) @Max(10) Integer multiplier
) {
    public RoomTypeEntity toEntity() {
        return new RoomTypeEntity(description, multiplier);
    }
}
