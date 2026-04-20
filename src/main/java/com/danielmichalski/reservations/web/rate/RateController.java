package com.danielmichalski.reservations.web.rate;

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

import com.danielmichalski.reservations.domain.rate.entity.RateEntity;
import com.danielmichalski.reservations.domain.rate.repository.RateRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomTypeRepository;

@RestController
@RequestMapping("/api/rates")
public class RateController {

    private final RateRepository rateRepository;
    private final RoomRepository roomRepository;
    private final RoomTypeRepository roomTypeRepository;

    public RateController(RateRepository rateRepository,
                          RoomRepository roomRepository,
                          RoomTypeRepository roomTypeRepository) {
        this.rateRepository = rateRepository;
        this.roomRepository = roomRepository;
        this.roomTypeRepository = roomTypeRepository;
    }

    @GetMapping
    public List<RateResponse> getAll() {
        return rateRepository.findAll().stream()
                .map(RateResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public RateResponse getById(@PathVariable Long id) {
        return rateRepository.findById(id)
                .map(RateResponse::from)
                .orElseThrow(() -> new EntityNotFoundException("Rate not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RateResponse create(@Valid @RequestBody RateRequest request) {
        var room = roomRepository.findById(request.roomId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Room not found with id: " + request.roomId()));
        var roomType = roomTypeRepository.findById(request.roomTypeId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "RoomType not found with id: " + request.roomTypeId()));
        var entity = new RateEntity(room, roomType, request.defaultRate());
        var saved = rateRepository.save(entity);
        return RateResponse.from(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!rateRepository.existsById(id)) {
            throw new EntityNotFoundException("Rate not found with id: " + id);
        }
        rateRepository.deleteById(id);
    }
}
