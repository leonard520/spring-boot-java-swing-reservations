package com.danielmichalski.reservations.web.room;

import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;

public record RoomStatusResponse(Long id, String status, String statusDescription) {
    public static RoomStatusResponse from(RoomStatusEntity entity) {
        return new RoomStatusResponse(entity.getId(), entity.getStatus(), entity.getStatusDescription());
    }
}
