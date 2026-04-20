package com.danielmichalski.reservations.web.rate;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.rate.entity.RateEntity;
import com.danielmichalski.reservations.domain.rate.repository.RateRepository;
import com.danielmichalski.reservations.domain.room.entity.RoomEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomStatusEntity;
import com.danielmichalski.reservations.domain.room.entity.RoomTypeEntity;
import com.danielmichalski.reservations.domain.room.repository.RoomRepository;
import com.danielmichalski.reservations.domain.room.repository.RoomTypeRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RateControllerTest {

    @Mock
    private RateRepository rateRepository;

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private RoomTypeRepository roomTypeRepository;

    private RateController controller;

    private RoomStatusEntity sampleRoomStatus;
    private RoomEntity sampleRoom;
    private RoomTypeEntity sampleRoomType;
    private RateEntity sampleRate;

    @BeforeEach
    void setUp() {
        controller = new RateController(rateRepository, roomRepository, roomTypeRepository);

        sampleRoomStatus = new RoomStatusEntity("Available", "Room is available");
        setId(sampleRoomStatus, 1L);

        sampleRoom = new RoomEntity(sampleRoomStatus, 2, "Standard Double");
        setId(sampleRoom, 1L);

        sampleRoomType = new RoomTypeEntity("Deluxe", 2);
        setId(sampleRoomType, 1L);

        sampleRate = new RateEntity(sampleRoom, sampleRoomType, 150L);
        setId(sampleRate, 1L);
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
    void getAll_returnsAllRates() {
        when(rateRepository.findAll()).thenReturn(List.of(sampleRate));

        List<RateResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).defaultRate()).isEqualTo(150L);
        assertThat(result.get(0).room().id()).isEqualTo(1L);
        assertThat(result.get(0).roomType().id()).isEqualTo(1L);
    }

    @Test
    void getAll_returnsEmptyListWhenNoRates() {
        when(rateRepository.findAll()).thenReturn(List.of());

        List<RateResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsRate() {
        when(rateRepository.findById(1L)).thenReturn(Optional.of(sampleRate));

        RateResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.defaultRate()).isEqualTo(150L);
        assertThat(result.room().id()).isEqualTo(1L);
        assertThat(result.room().description()).isEqualTo("Standard Double");
        assertThat(result.roomType().id()).isEqualTo(1L);
        assertThat(result.roomType().description()).isEqualTo("Deluxe");
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(rateRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new RateRequest(1L, 1L, 200L);
        var savedRate = new RateEntity(sampleRoom, sampleRoomType, 200L);
        setId(savedRate, 2L);

        when(roomRepository.findById(1L)).thenReturn(Optional.of(sampleRoom));
        when(roomTypeRepository.findById(1L)).thenReturn(Optional.of(sampleRoomType));
        when(rateRepository.save(any(RateEntity.class))).thenReturn(savedRate);

        RateResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.defaultRate()).isEqualTo(200L);
        assertThat(result.room().id()).isEqualTo(1L);
        assertThat(result.roomType().id()).isEqualTo(1L);
        verify(rateRepository).save(any(RateEntity.class));
    }

    @Test
    void create_throwsWhenRoomNotFound() {
        var request = new RateRequest(99L, 1L, 200L);

        when(roomRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(rateRepository, never()).save(any());
    }

    @Test
    void create_throwsWhenRoomTypeNotFound() {
        var request = new RateRequest(1L, 99L, 200L);

        when(roomRepository.findById(1L)).thenReturn(Optional.of(sampleRoom));
        when(roomTypeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(rateRepository, never()).save(any());
    }

    @Test
    void delete_deletesWhenExists() {
        when(rateRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(rateRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(rateRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(rateRepository, never()).deleteById(any());
    }
}
