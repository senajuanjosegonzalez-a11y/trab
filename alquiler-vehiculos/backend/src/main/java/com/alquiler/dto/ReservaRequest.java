package com.alquiler.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record ReservaRequest(
        @NotNull Long vehiculoId,
        @NotBlank String nombreCliente,
        @NotBlank @Email String emailCliente,
        @NotNull @FutureOrPresent LocalDate fechaInicio,
        @NotNull LocalDate fechaFin
) {}
