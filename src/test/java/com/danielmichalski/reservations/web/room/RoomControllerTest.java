package com.danielmichalski.reservations.web.room;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.room.entity.RoomEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;
import com.danielmichalski.reservations.domain.room.repository.RoomRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomStatusRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RoomControllerTest {

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private RoomStatusRepository roomStatusRepository;

    @InjectMocks
    private RoomController controller;

    private RoomEntity sampleEntity;
    private RoomStatusEntity sampleRoomStatus;

    @BeforeEach
    void setUp() {
        sampleRoomStatus = new RoomStatusEntity("Available", "Room is available for booking");
        setId(sampleRoomStatus, 1L);

        sampleEntity = new RoomEntity(sampleRoomStatus, 3, "Deluxe Room");
        setId(sampleEntity, 10L);
    }

    @Test
    void getAll_returnsAllRooms() {
        when(roomRepository.findAll()).thenReturn(List.of(sampleEntity));

        List<RoomResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(10L);
        assertThat(result.get(0).numberOfPeople()).isEqualTo(3);
        assertThat(result.get(0).description()).isEqualTo("Deluxe Room");
        assertThat(result.get(0).roomStatus().id()).isEqualTo(1L);
        assertThat(result.get(0).roomStatus().status()).isEqualTo("Available");
    }

    @Test
    void getAll_returnsEmptyList() {
        when(roomRepository.findAll()).thenReturn(List.of());

        List<RoomResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsRoom() {
        when(roomRepository.findById(10L)).thenReturn(Optional.of(sampleEntity));

        RoomResponse result = controller.getById(10L);

        assertThat(result.id()).isEqualTo(10L);
        assertThat(result.numberOfPeople()).isEqualTo(3);
        assertThat(result.description()).isEqualTo("Deluxe Room");
        assertThat(result.roomStatus().id()).isEqualTo(1L);
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(roomRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new RoomRequest(1L, 2, "Standard Room");
        var savedEntity = new RoomEntity(sampleRoomStatus, 2, "Standard Room");
        setId(savedEntity, 11L);

        when(roomStatusRepository.findById(1L)).thenReturn(Optional.of(sampleRoomStatus));
        when(roomRepository.save(any(RoomEntity.class))).thenReturn(savedEntity);

        RoomResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(11L);
        assertThat(result.numberOfPeople()).isEqualTo(2);
        assertThat(result.description()).isEqualTo("Standard Room");
        assertThat(result.roomStatus().id()).isEqualTo(1L);
        verify(roomRepository).save(any(RoomEntity.class));
    }

    @Test
    void create_throwsWhenRoomStatusNotFound() {
        var request = new RoomRequest(99L, 2, "Standard Room");

        when(roomStatusRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(roomRepository, never()).save(any());
    }

    @Test
    void delete_deletesWhenExists() {
        when(roomRepository.existsById(10L)).thenReturn(true);

        controller.delete(10L);

        verify(roomRepository).deleteById(10L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(roomRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(roomRepository, never()).deleteById(any());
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
