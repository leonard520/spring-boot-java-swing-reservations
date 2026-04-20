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

import com.danielmichalski.reservations.domain.room.repository.RoomStatusRepository;

@RestController
@RequestMapping("/api/room-statuses")
public class RoomStatusController {

    private final RoomStatusRepository roomStatusRepository;

    public RoomStatusController(RoomStatusRepository roomStatusRepository) {
        this.roomStatusRepository = roomStatusRepository;
    }

    @GetMapping
    public List<RoomStatusResponse> getAll() {
        return roomStatusRepository.findAll().stream()
                .map(RoomStatusResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public RoomStatusResponse getById(@PathVariable Long id) {
        return roomStatusRepository.findById(id)
                .map(RoomStatusResponse::from)
                .orElseThrow(() -> new EntityNotFoundException("Room status not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RoomStatusResponse create(@Valid @RequestBody RoomStatusRequest request) {
        var entity = request.toEntity();
        var saved = roomStatusRepository.save(entity);
        return RoomStatusResponse.from(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!roomStatusRepository.existsById(id)) {
            throw new EntityNotFoundException("Room status not found with id: " + id);
        }
        roomStatusRepository.deleteById(id);
    }
}
