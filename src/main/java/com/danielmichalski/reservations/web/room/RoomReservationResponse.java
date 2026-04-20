package com.danielmichalski.reservations.web.room;

import java.time.LocalDate;

import com.danielmichalski.reservations.domain.reservation.entity.ReservationEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomXReservationEntity;
import com.danielmichalski.reservations.web.config.DateConverter;

public record RoomReservationResponse(
        Long roomId,
        Long reservationId,
        RoomSummary room,
        ReservationSummary reservation,
        Integer roomPrice
) {
    public record RoomSummary(Long id, Integer numberOfPeople, String description) {}

    public record ReservationSummary(Long id, String clientName, LocalDate fromDate, LocalDate toDate) {}

    public static RoomReservationResponse from(RoomXReservationEntity entity) {
        RoomEntity r = entity.getRoom();
        ReservationEntity res = entity.getReservation();
        return new RoomReservationResponse(
                r.getId(),
                res.getId(),
                new RoomSummary(r.getId(), r.getNumberOfPeople(), r.getDescription()),
                new ReservationSummary(
                        res.getId(),
                        res.getClient().getName() + " " + res.getClient().getSurname(),
                        DateConverter.toLocalDate(res.getFromDate()),
                        DateConverter.toLocalDate(res.getToDate())
                ),
                (int) entity.getRoomPrice()
        );
    }
}
