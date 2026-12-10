package com.alquiler.service;

import com.alquiler.dto.ReservaRequest;
import com.alquiler.exception.BusinessException;
import com.alquiler.exception.NotFoundException;
import com.alquiler.model.EstadoReserva;
import com.alquiler.model.Reserva;
import com.alquiler.model.Vehiculo;
import com.alquiler.repository.ReservaRepository;
import com.alquiler.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final VehiculoRepository vehiculoRepository;
    private final NotificationClient notificationClient;

    @Transactional(readOnly = true)
    public List<Reserva> listar() {
        return reservaRepository.findAllByOrderByIdDesc();
    }

    @Transactional
    public Reserva crear(ReservaRequest req) {
        if (req.fechaFin().isBefore(req.fechaInicio())) {
            throw new BusinessException("La fecha de fin no puede ser anterior a la fecha de inicio");
        }

        Vehiculo vehiculo = vehiculoRepository.findByIdForUpdate(req.vehiculoId())
                .orElseThrow(() -> new NotFoundException("Vehículo no encontrado: " + req.vehiculoId()));

        if (!Boolean.TRUE.equals(vehiculo.getDisponible())) {
            throw new BusinessException("El vehículo seleccionado no está disponible", HttpStatus.CONFLICT);
        }

        long dias = Math.max(1, ChronoUnit.DAYS.between(req.fechaInicio(), req.fechaFin()));
        BigDecimal costo = vehiculo.getTarifaDiaria().multiply(BigDecimal.valueOf(dias));

        vehiculo.setDisponible(false);
        vehiculoRepository.save(vehiculo);

        Reserva reserva = reservaRepository.save(Reserva.builder()
                .vehiculo(vehiculo)
                .nombreCliente(req.nombreCliente())
                .emailCliente(req.emailCliente())
                .fechaInicio(req.fechaInicio())
                .fechaFin(req.fechaFin())
                .costoTotal(costo)
                .estado(EstadoReserva.ACTIVA)
                .build());

        // Falla de forma controlada: nunca revierte la reserva.
        notificationClient.enviarConfirmacion(reserva);
        return reserva;
    }

    @Transactional
    public Reserva finalizar(Long id) {
        Reserva reserva = reservaRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Reserva no encontrada: " + id));

        if (reserva.getEstado() == EstadoReserva.FINALIZADA) {
            throw new BusinessException("La reserva ya está finalizada", HttpStatus.CONFLICT);
        }

        reserva.setEstado(EstadoReserva.FINALIZADA);
        Vehiculo vehiculo = reserva.getVehiculo();
        vehiculo.setDisponible(true);
        vehiculoRepository.save(vehiculo);
        return reservaRepository.save(reserva);
    }
}
