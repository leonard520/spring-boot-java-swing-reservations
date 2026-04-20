package com.danielmichalski.reservations.web.reservation;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.address.entity.AddressEntity;
import com.danielmichalski.reservations.domain.client.entity.ClientEntity;
import com.danielmichalski.reservations.domain.client.repository.ClientRepository;
import com.danielmichalski.reservations.domain.payment.entity.PaymentEntity;
import com.danielmichalski.reservations.domain.payment.entity.PaymentMethodEntity;
import com.danielmichalski.reservations.domain.payment.repository.PaymentRepository;
import com.danielmichalski.reservations.domain.reservation.entity.ReservationEntity;
import com.danielmichalski.reservations.domain.reservation.entity.ReservationStatusEntity;
import com.danielmichalski.reservations.domain.reservation.repository.ReservationRepository;
import com.danielmichalski.reservations.domain.reservation.repository.ReservationStatusRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReservationControllerTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private ReservationStatusRepository reservationStatusRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private ClientRepository clientRepository;

    private ReservationController controller;

    private ReservationStatusEntity sampleStatus;
    private PaymentMethodEntity samplePaymentMethod;
    private PaymentEntity samplePayment;
    private AddressEntity sampleAddress;
    private ClientEntity sampleClient;
    private ReservationEntity sampleReservation;

    @BeforeEach
    void setUp() {
        controller = new ReservationController(reservationRepository,
                reservationStatusRepository, paymentRepository, clientRepository);

        sampleStatus = new ReservationStatusEntity("Confirmed");
        setId(sampleStatus, 1L);

        samplePaymentMethod = new PaymentMethodEntity("Credit Card");
        setId(samplePaymentMethod, 1L);

        samplePayment = new PaymentEntity(samplePaymentMethod, 500L, new Date(1713484800000L));
        setId(samplePayment, 1L);

        sampleAddress = new AddressEntity("Main St", "10", "5A", "Warsaw", "00-001");
        setId(sampleAddress, 1L);

        sampleClient = new ClientEntity(sampleAddress, "John", "Doe", "12345678901", "555-1234", "john@example.com");
        setId(sampleClient, 1L);

        sampleReservation = new ReservationEntity(sampleStatus, samplePayment, sampleClient,
                new Date(1713484800000L), new Date(1713571200000L), new Date(1713484800000L), 100L);
        setId(sampleReservation, 1L);
    }

    private void setId(Object entity, Long id) {
        try {
            var idField = entity.getClass().getSuperclass().getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(entity, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Test
    void getAll_returnsAllReservations() {
        when(reservationRepository.findAll()).thenReturn(List.of(sampleReservation));

        List<ReservationResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).amount()).isEqualTo(100L);
        assertThat(result.get(0).reservationStatus().id()).isEqualTo(1L);
        assertThat(result.get(0).client().id()).isEqualTo(1L);
        assertThat(result.get(0).payment().id()).isEqualTo(1L);
    }

    @Test
    void getAll_returnsEmptyListWhenNoReservations() {
        when(reservationRepository.findAll()).thenReturn(List.of());

        List<ReservationResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsReservation() {
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(sampleReservation));

        ReservationResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.amount()).isEqualTo(100L);
        assertThat(result.reservationStatus().status()).isEqualTo("Confirmed");
        assertThat(result.client().name()).isEqualTo("John");
        assertThat(result.payment().value()).isEqualTo(500L);
        assertThat(result.fromDate()).isNotNull();
        assertThat(result.toDate()).isNotNull();
        assertThat(result.reservationDate()).isNotNull();
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(reservationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new ReservationRequest(1L, 1L, 1L,
                LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 5), 200L);
        var savedReservation = new ReservationEntity(sampleStatus, samplePayment, sampleClient,
                new Date(1746057600000L), new Date(1746403200000L), new Date(), 200L);
        setId(savedReservation, 2L);

        when(reservationStatusRepository.findById(1L)).thenReturn(Optional.of(sampleStatus));
        when(paymentRepository.findById(1L)).thenReturn(Optional.of(samplePayment));
        when(clientRepository.findById(1L)).thenReturn(Optional.of(sampleClient));
        when(reservationRepository.save(any(ReservationEntity.class))).thenReturn(savedReservation);

        ReservationResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.amount()).isEqualTo(200L);
        assertThat(result.reservationStatus().id()).isEqualTo(1L);
        assertThat(result.client().id()).isEqualTo(1L);
        assertThat(result.payment().id()).isEqualTo(1L);
        verify(reservationRepository).save(any(ReservationEntity.class));
    }

    @Test
    void create_throwsWhenReservationStatusNotFound() {
        var request = new ReservationRequest(99L, 1L, 1L,
                LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 5), 200L);

        when(reservationStatusRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void create_throwsWhenPaymentNotFound() {
        var request = new ReservationRequest(1L, 99L, 1L,
                LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 5), 200L);

        when(reservationStatusRepository.findById(1L)).thenReturn(Optional.of(sampleStatus));
        when(paymentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void create_throwsWhenClientNotFound() {
        var request = new ReservationRequest(1L, 1L, 99L,
                LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 5), 200L);

        when(reservationStatusRepository.findById(1L)).thenReturn(Optional.of(sampleStatus));
        when(paymentRepository.findById(1L)).thenReturn(Optional.of(samplePayment));
        when(clientRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void delete_deletesWhenExists() {
        when(reservationRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(reservationRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(reservationRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(reservationRepository, never()).deleteById(any());
    }

    @Test
    void create_rejectsWhenFromDateNotBeforeToDate() {
        Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

        var request = new ReservationRequest(1L, 1L, 1L,
                LocalDate.of(2026, 5, 5), LocalDate.of(2026, 5, 1), 200L);

        Set<ConstraintViolation<ReservationRequest>> violations = validator.validate(request);

        assertThat(violations).anyMatch(v -> v.getMessage().equals("fromDate must be before toDate"));
    }

    @Test
    void create_rejectsWhenFromDateEqualsToDate() {
        Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

        var request = new ReservationRequest(1L, 1L, 1L,
                LocalDate.of(2026, 5, 5), LocalDate.of(2026, 5, 5), 200L);

        Set<ConstraintViolation<ReservationRequest>> violations = validator.validate(request);

        assertThat(violations).anyMatch(v -> v.getMessage().equals("fromDate must be before toDate"));
    }

    @Test
    void create_acceptsValidDateRange() {
        Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

        var request = new ReservationRequest(1L, 1L, 1L,
                LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 5), 200L);

        Set<ConstraintViolation<ReservationRequest>> violations = validator.validate(request);

        assertThat(violations).noneMatch(v -> v.getMessage().equals("fromDate must be before toDate"));
    }
}
