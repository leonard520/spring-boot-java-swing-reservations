package com.danielmichalski.reservations.web.reservation;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.reservation.entity.ReservationStatusEntity;
import com.danielmichalski.reservations.domain.reservation.repository.ReservationStatusRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReservationStatusControllerTest {

    @Mock
    private ReservationStatusRepository reservationStatusRepository;

    @InjectMocks
    private ReservationStatusController controller;

    private ReservationStatusEntity sampleEntity;

    @BeforeEach
    void setUp() {
        sampleEntity = new ReservationStatusEntity("Confirmed");
        setId(sampleEntity, 1L);
    }

    @Test
    void getAll_returnsAllStatuses() {
        when(reservationStatusRepository.findAll()).thenReturn(List.of(sampleEntity));

        List<ReservationStatusResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).status()).isEqualTo("Confirmed");
    }

    @Test
    void getAll_returnsEmptyList() {
        when(reservationStatusRepository.findAll()).thenReturn(List.of());

        List<ReservationStatusResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsStatus() {
        when(reservationStatusRepository.findById(1L)).thenReturn(Optional.of(sampleEntity));

        ReservationStatusResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.status()).isEqualTo("Confirmed");
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(reservationStatusRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new ReservationStatusRequest("Pending");
        var savedEntity = new ReservationStatusEntity("Pending");
        setId(savedEntity, 2L);

        when(reservationStatusRepository.save(any(ReservationStatusEntity.class))).thenReturn(savedEntity);

        ReservationStatusResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.status()).isEqualTo("Pending");
        verify(reservationStatusRepository).save(any(ReservationStatusEntity.class));
    }

    @Test
    void delete_deletesWhenExists() {
        when(reservationStatusRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(reservationStatusRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(reservationStatusRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(reservationStatusRepository, never()).deleteById(any());
    }

    private static void setId(Object entity, Long id) {
        try {
            var idField = entity.getClass().getSuperclass().getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(entity, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
