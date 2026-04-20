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

import com.danielmichalski.reservations.domain.room.entity.RoomTypeEntity;
import com.danielmichalski.reservations.domain.room.repository.RoomTypeRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RoomTypeControllerTest {

    @Mock
    private RoomTypeRepository roomTypeRepository;

    @InjectMocks
    private RoomTypeController controller;

    private RoomTypeEntity sampleEntity;

    @BeforeEach
    void setUp() {
        sampleEntity = new RoomTypeEntity("Suite", 3);
        setId(sampleEntity, 1L);
    }

    @Test
    void getAll_returnsAllRoomTypes() {
        when(roomTypeRepository.findAll()).thenReturn(List.of(sampleEntity));

        List<RoomTypeResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).description()).isEqualTo("Suite");
        assertThat(result.get(0).multiplier()).isEqualTo(3);
    }

    @Test
    void getAll_returnsEmptyList() {
        when(roomTypeRepository.findAll()).thenReturn(List.of());

        List<RoomTypeResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsRoomType() {
        when(roomTypeRepository.findById(1L)).thenReturn(Optional.of(sampleEntity));

        RoomTypeResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.description()).isEqualTo("Suite");
        assertThat(result.multiplier()).isEqualTo(3);
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(roomTypeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new RoomTypeRequest("Standard", 1);
        var savedEntity = new RoomTypeEntity("Standard", 1);
        setId(savedEntity, 2L);

        when(roomTypeRepository.save(any(RoomTypeEntity.class))).thenReturn(savedEntity);

        RoomTypeResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.description()).isEqualTo("Standard");
        assertThat(result.multiplier()).isEqualTo(1);
        verify(roomTypeRepository).save(any(RoomTypeEntity.class));
    }

    @Test
    void delete_deletesWhenExists() {
        when(roomTypeRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(roomTypeRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(roomTypeRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(roomTypeRepository, never()).deleteById(any());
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
