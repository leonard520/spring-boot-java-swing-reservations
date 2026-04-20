package com.danielmichalski.reservations.web.rate;

import com.danielmichalski.reservations.domain.rate.entity.RateEntity;
import com.danielmichalski.reservations.web.room.RoomResponse;
import com.danielmichalski.reservations.web.room.RoomTypeResponse;

public record RateResponse(
        Long id,
        RoomResponse room,
        RoomTypeResponse roomType,
        Long defaultRate
) {
    public static RateResponse from(RateEntity entity) {
        return new RateResponse(
                entity.getId(),
                RoomResponse.from(entity.getRoom()),
                RoomTypeResponse.from(entity.getRoomType()),
                entity.getDefaultRate()
        );
    }
}
