package com.danielmichalski.reservations.web.room;

import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.danielmichalski.reservations.domain.room.entity.RoomEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;
import com.danielmichalski.reservations.domain.room.repository.RoomRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomStatusRepository;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomRepository roomRepository;
    private final RoomStatusRepository roomStatusRepository;

    public RoomController(RoomRepository roomRepository, RoomStatusRepository roomStatusRepository) {
        this.roomRepository = roomRepository;
        this.roomStatusRepository = roomStatusRepository;
    }

    @GetMapping
    public List<RoomResponse> getAll() {
        return roomRepository.findAll().stream()
                .map(RoomResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public RoomResponse getById(@PathVariable Long id) {
        return roomRepository.findById(id)
                .map(RoomResponse::from)
                .orElseThrow(() -> new EntityNotFoundException("Room not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomResponse create(@Valid @RequestBody RoomRequest request) {
        RoomStatusEntity roomStatus = roomStatusRepository.findById(request.roomStatusId())
                .orElseThrow(() -> new EntityNotFoundException("Room status not found with id: " + request.roomStatusId()));
        var entity = new RoomEntity(roomStatus, request.numberOfPeople(), request.description());
        var saved = roomRepository.save(entity);
        return RoomResponse.from(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!roomRepository.existsById(id)) {
            throw new EntityNotFoundException("Room not found with id: " + id);
        }
        roomRepository.deleteById(id);
    }
}
