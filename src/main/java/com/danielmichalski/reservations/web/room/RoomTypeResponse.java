package com.danielmichalski.reservations.web.room;

import com.danielmichalski.reservations.domain.room.entity.RoomTypeEntity;

public record RoomTypeResponse(Long id, String description, Integer multiplier) {
    public static RoomTypeResponse from(RoomTypeEntity entity) {
        return new RoomTypeResponse(entity.getId(), entity.getDescription(), entity.getMultiplier());
    }
}
