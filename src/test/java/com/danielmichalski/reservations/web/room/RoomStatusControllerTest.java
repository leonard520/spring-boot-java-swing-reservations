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

import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;
import com.danielmichalski.reservations.domain.room.repository.RoomStatusRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RoomStatusControllerTest {

    @Mock
    private RoomStatusRepository roomStatusRepository;

    @InjectMocks
    private RoomStatusController controller;

    private RoomStatusEntity sampleEntity;

    @BeforeEach
    void setUp() {
        sampleEntity = new RoomStatusEntity("Available", "Room is available for booking");
        setId(sampleEntity, 1L);
    }

    @Test
    void getAll_returnsAllRoomStatuses() {
        when(roomStatusRepository.findAll()).thenReturn(List.of(sampleEntity));

        List<RoomStatusResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).status()).isEqualTo("Available");
        assertThat(result.get(0).statusDescription()).isEqualTo("Room is available for booking");
    }

    @Test
    void getAll_returnsEmptyList() {
        when(roomStatusRepository.findAll()).thenReturn(List.of());

        List<RoomStatusResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsRoomStatus() {
        when(roomStatusRepository.findById(1L)).thenReturn(Optional.of(sampleEntity));

        RoomStatusResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.status()).isEqualTo("Available");
        assertThat(result.statusDescription()).isEqualTo("Room is available for booking");
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(roomStatusRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new RoomStatusRequest("Occupied", "Room is currently occupied");
        var savedEntity = new RoomStatusEntity("Occupied", "Room is currently occupied");
        setId(savedEntity, 2L);

        when(roomStatusRepository.save(any(RoomStatusEntity.class))).thenReturn(savedEntity);

        RoomStatusResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.status()).isEqualTo("Occupied");
        assertThat(result.statusDescription()).isEqualTo("Room is currently occupied");
        verify(roomStatusRepository).save(any(RoomStatusEntity.class));
    }

    @Test
    void delete_deletesWhenExists() {
        when(roomStatusRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(roomStatusRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(roomStatusRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(roomStatusRepository, never()).deleteById(any());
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
