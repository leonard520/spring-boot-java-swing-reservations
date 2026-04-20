package com.danielmichalski.reservations.web.room;

import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.danielmichalski.reservations.domain.reservation.repository.ReservationRepository;
import com.danielmichalski.reservations.domain.room.entity.RoomXReservationEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomXReservationPK;
import com.danielmichalski.reservations.domain.room.repository.RoomRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomXReservationRepository;

@RestController
@RequestMapping("/api/room-reservations")
public class RoomReservationController {

    private final RoomXReservationRepository roomXReservationRepository;
    private final RoomRepository roomRepository;
    private final ReservationRepository reservationRepository;

    public RoomReservationController(RoomXReservationRepository roomXReservationRepository,
                                     RoomRepository roomRepository,
                                     ReservationRepository reservationRepository) {
        this.roomXReservationRepository = roomXReservationRepository;
        this.roomRepository = roomRepository;
        this.reservationRepository = reservationRepository;
    }

    @GetMapping
    public List<RoomReservationResponse> getAll() {
        return roomXReservationRepository.findAll().stream()
                .map(RoomReservationResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomReservationResponse create(@Valid @RequestBody RoomReservationRequest request) {
        var room = roomRepository.findById(request.roomId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Room not found with id: " + request.roomId()));
        var reservation = reservationRepository.findById(request.reservationId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Reservation not found with id: " + request.reservationId()));
        var pk = new RoomXReservationPK(room, reservation);
        var entity = new RoomXReservationEntity(pk);
        entity.setRoomPrice(request.roomPrice());
        var saved = roomXReservationRepository.save(entity);
        return RoomReservationResponse.from(saved);
    }

    @DeleteMapping
    public void delete(@Valid @RequestBody RoomReservationDeleteRequest request) {
        var room = roomRepository.findById(request.roomId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Room not found with id: " + request.roomId()));
        var reservation = reservationRepository.findById(request.reservationId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Reservation not found with id: " + request.reservationId()));
        var pk = new RoomXReservationPK(room, reservation);
        var entity = new RoomXReservationEntity(pk);
        roomXReservationRepository.delete(entity);
    }
}
