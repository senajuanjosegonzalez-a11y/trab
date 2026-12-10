package com.alquiler.dto;

import com.alquiler.model.EstadoReserva;
import com.alquiler.model.Reserva;
import com.alquiler.model.TipoVehiculo;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ReservaResponse(
        Long id,
        Long vehiculoId,
        String vehiculoMarca,
        String vehiculoModelo,
        String vehiculoPlaca,
        TipoVehiculo vehiculoTipo,
        String nombreCliente,
        String emailCliente,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        BigDecimal costoTotal,
        EstadoReserva estado
) {
    public static ReservaResponse from(Reserva r) {
        return new ReservaResponse(
                r.getId(),
                r.getVehiculo().getId(),
                r.getVehiculo().getMarca(),
                r.getVehiculo().getModelo(),
                r.getVehiculo().getPlaca(),
                r.getVehiculo().getTipo(),
                r.getNombreCliente(),
                r.getEmailCliente(),
                r.getFechaInicio(),
                r.getFechaFin(),
                r.getCostoTotal(),
                r.getEstado());
    }
}
