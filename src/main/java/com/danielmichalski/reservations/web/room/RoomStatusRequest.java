package com.danielmichalski.reservations.web.room;

import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RoomStatusRequest(
        @NotBlank @Size(max = 100) String status,
        @NotBlank @Size(max = 255) String statusDescription
) {
    public RoomStatusEntity toEntity() {
        return new RoomStatusEntity(status, statusDescription);
    }
}
