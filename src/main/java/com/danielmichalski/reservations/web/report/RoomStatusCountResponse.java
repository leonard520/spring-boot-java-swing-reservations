package com.danielmichalski.reservations.web.report;

import com.danielmichalski.reservations.domain.room.dto.RoomStatusesCountDto;

public record RoomStatusCountResponse(String status, long count) {
    public static RoomStatusCountResponse from(RoomStatusesCountDto dto) {
        return new RoomStatusCountResponse(dto.status(), dto.count());
    }
}
