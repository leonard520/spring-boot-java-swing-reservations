package com.danielmichalski.reservations.web.reservation;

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

import com.danielmichalski.reservations.domain.reservation.repository.ReservationStatusRepository;

@RestController
@RequestMapping("/api/reservation-statuses")
public class ReservationStatusController {

    private final ReservationStatusRepository reservationStatusRepository;

    public ReservationStatusController(ReservationStatusRepository reservationStatusRepository) {
        this.reservationStatusRepository = reservationStatusRepository;
    }

    @GetMapping
    public List<ReservationStatusResponse> getAll() {
        return reservationStatusRepository.findAll().stream()
                .map(ReservationStatusResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public ReservationStatusResponse getById(@PathVariable Long id) {
        return reservationStatusRepository.findById(id)
                .map(ReservationStatusResponse::from)
                .orElseThrow(() -> new EntityNotFoundException("Reservation status not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationStatusResponse create(@Valid @RequestBody ReservationStatusRequest request) {
        var entity = request.toEntity();
        var saved = reservationStatusRepository.save(entity);
        return ReservationStatusResponse.from(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!reservationStatusRepository.existsById(id)) {
            throw new EntityNotFoundException("Reservation status not found with id: " + id);
        }
        reservationStatusRepository.deleteById(id);
    }
}
