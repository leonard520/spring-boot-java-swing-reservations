package com.danielmichalski.reservations.web.room;

import com.danielmichalski.reservations.domain.room.entity.RoomEntity;

public record RoomResponse(
        Long id,
        RoomStatusResponse roomStatus,
        Integer numberOfPeople,
        String description
) {
    public static RoomResponse from(RoomEntity entity) {
        return new RoomResponse(
                entity.getId(),
                RoomStatusResponse.from(entity.getRoomStatus()),
                entity.getNumberOfPeople(),
                entity.getDescription()
        );
    }
}
