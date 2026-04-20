package com.danielmichalski.reservations.web.room;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.address.entity.AddressEntity;
import com.danielmichalski.reservations.domain.client.entity.ClientEntity;
import com.danielmichalski.reservations.domain.payment.entity.PaymentEntity;
import com.danielmichalski.reservations.domain.payment.entity.PaymentMethodEntity;
import com.danielmichalski.reservations.domain.reservation.entity.ReservationEntity;
import com.danielmichalski.reservations.domain.reservation.entity.ReservationStatusEntity;
import com.danielmichalski.reservations.domain.reservation.repository.ReservationRepository;
import com.danielmichalski.reservations.domain.room.entity.RoomEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomXReservationEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomXReservationPK;
import com.danielmichalski.reservations.domain.room.repository.RoomRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomXReservationRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RoomReservationControllerTest {

    @Mock
    private RoomXReservationRepository roomXReservationRepository;

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private ReservationRepository reservationRepository;

    private RoomReservationController controller;

    private RoomStatusEntity sampleRoomStatus;
    private RoomEntity sampleRoom;
    private ReservationStatusEntity sampleReservationStatus;
    private PaymentMethodEntity samplePaymentMethod;
    private PaymentEntity samplePayment;
    private AddressEntity sampleAddress;
    private ClientEntity sampleClient;
    private ReservationEntity sampleReservation;
    private RoomXReservationEntity sampleRoomReservation;

    @BeforeEach
    void setUp() {
        controller = new RoomReservationController(roomXReservationRepository,
                roomRepository, reservationRepository);

        sampleRoomStatus = new RoomStatusEntity("Available", "Room is available");
        setId(sampleRoomStatus, 1L);

        sampleRoom = new RoomEntity(sampleRoomStatus, 2, "Standard Double");
        setId(sampleRoom, 1L);

        sampleReservationStatus = new ReservationStatusEntity("Confirmed");
        setId(sampleReservationStatus, 1L);

        samplePaymentMethod = new PaymentMethodEntity("Credit Card");
        setId(samplePaymentMethod, 1L);

        samplePayment = new PaymentEntity(samplePaymentMethod, 500L, new Date(1713484800000L));
        setId(samplePayment, 1L);

        sampleAddress = new AddressEntity("Main St", "10", "5A", "Warsaw", "00-001");
        setId(sampleAddress, 1L);

        sampleClient = new ClientEntity(sampleAddress, "John", "Doe", "12345678901", "555-1234", "john@example.com");
        setId(sampleClient, 1L);

        sampleReservation = new ReservationEntity(sampleReservationStatus, samplePayment, sampleClient,
                new Date(1713484800000L), new Date(1713571200000L), new Date(1713484800000L), 100L);
        setId(sampleReservation, 1L);

        var pk = new RoomXReservationPK(sampleRoom, sampleReservation);
        sampleRoomReservation = new RoomXReservationEntity(pk);
        sampleRoomReservation.setRoomPrice(250);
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
    void getAll_returnsAllRoomReservations() {
        when(roomXReservationRepository.findAll()).thenReturn(List.of(sampleRoomReservation));

        List<RoomReservationResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).roomId()).isEqualTo(1L);
        assertThat(result.get(0).reservationId()).isEqualTo(1L);
        assertThat(result.get(0).roomPrice()).isEqualTo(250);
        assertThat(result.get(0).room().description()).isEqualTo("Standard Double");
        assertThat(result.get(0).reservation().clientName()).isEqualTo("John Doe");
    }

    @Test
    void getAll_returnsEmptyListWhenNoRoomReservations() {
        when(roomXReservationRepository.findAll()).thenReturn(List.of());

        List<RoomReservationResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new RoomReservationRequest(1L, 1L, 300);

        when(roomRepository.findById(1L)).thenReturn(Optional.of(sampleRoom));
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(sampleReservation));
        when(roomXReservationRepository.save(any(RoomXReservationEntity.class)))
                .thenReturn(sampleRoomReservation);

        RoomReservationResponse result = controller.create(request);

        assertThat(result.roomId()).isEqualTo(1L);
        assertThat(result.reservationId()).isEqualTo(1L);
        assertThat(result.roomPrice()).isEqualTo(250);
        verify(roomXReservationRepository).save(any(RoomXReservationEntity.class));
    }

    @Test
    void create_throwsWhenRoomNotFound() {
        var request = new RoomReservationRequest(99L, 1L, 300);

        when(roomRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(roomXReservationRepository, never()).save(any());
    }

    @Test
    void create_throwsWhenReservationNotFound() {
        var request = new RoomReservationRequest(1L, 99L, 300);

        when(roomRepository.findById(1L)).thenReturn(Optional.of(sampleRoom));
        when(reservationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(roomXReservationRepository, never()).save(any());
    }

    @Test
    void delete_deletesWhenEntitiesExist() {
        var request = new RoomReservationDeleteRequest(1L, 1L);

        when(roomRepository.findById(1L)).thenReturn(Optional.of(sampleRoom));
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(sampleReservation));

        controller.delete(request);

        verify(roomXReservationRepository).delete(any(RoomXReservationEntity.class));
    }

    @Test
    void delete_throwsWhenRoomNotFound() {
        var request = new RoomReservationDeleteRequest(99L, 1L);

        when(roomRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.delete(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(roomXReservationRepository, never()).delete(any(RoomXReservationEntity.class));
    }

    @Test
    void delete_throwsWhenReservationNotFound() {
        var request = new RoomReservationDeleteRequest(1L, 99L);

        when(roomRepository.findById(1L)).thenReturn(Optional.of(sampleRoom));
        when(reservationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.delete(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(roomXReservationRepository, never()).delete(any(RoomXReservationEntity.class));
    }
}
