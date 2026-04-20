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

import com.danielmichalski.reservations.domain.client.repository.ClientRepository;
import com.danielmichalski.reservations.domain.payment.repository.PaymentRepository;
import com.danielmichalski.reservations.domain.reservation.entity.ReservationEntity;
import com.danielmichalski.reservations.domain.reservation.repository.ReservationRepository;
import com.danielmichalski.reservations.domain.reservation.repository.ReservationStatusRepository;
import com.danielmichalski.reservations.web.config.DateConverter;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationRepository reservationRepository;
    private final ReservationStatusRepository reservationStatusRepository;
    private final PaymentRepository paymentRepository;
    private final ClientRepository clientRepository;

    public ReservationController(ReservationRepository reservationRepository,
                                 ReservationStatusRepository reservationStatusRepository,
                                 PaymentRepository paymentRepository,
                                 ClientRepository clientRepository) {
        this.reservationRepository = reservationRepository;
        this.reservationStatusRepository = reservationStatusRepository;
        this.paymentRepository = paymentRepository;
        this.clientRepository = clientRepository;
    }

    @GetMapping
    public List<ReservationResponse> getAll() {
        return reservationRepository.findAll().stream()
                .map(ReservationResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public ReservationResponse getById(@PathVariable Long id) {
        return reservationRepository.findById(id)
                .map(ReservationResponse::from)
                .orElseThrow(() -> new EntityNotFoundException("Reservation not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponse create(@Valid @RequestBody ReservationRequest request) {
        var reservationStatus = reservationStatusRepository.findById(request.reservationStatusId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "ReservationStatus not found with id: " + request.reservationStatusId()));
        var payment = paymentRepository.findById(request.paymentId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Payment not found with id: " + request.paymentId()));
        var client = clientRepository.findById(request.clientId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Client not found with id: " + request.clientId()));
        var entity = new ReservationEntity(
                reservationStatus,
                payment,
                client,
                DateConverter.toDate(request.fromDate()),
                DateConverter.toDate(request.toDate()),
                DateConverter.toDate(java.time.LocalDate.now()),
                request.amount()
        );
        var saved = reservationRepository.save(entity);
        return ReservationResponse.from(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!reservationRepository.existsById(id)) {
            throw new EntityNotFoundException("Reservation not found with id: " + id);
        }
        reservationRepository.deleteById(id);
    }
}
