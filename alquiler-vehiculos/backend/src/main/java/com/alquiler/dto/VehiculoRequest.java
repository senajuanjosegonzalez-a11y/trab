package com.alquiler.dto;

import com.alquiler.model.TipoVehiculo;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record VehiculoRequest(
        @NotBlank String marca,
        @NotBlank String modelo,
        @NotBlank @Size(max = 20) String placa,
        @NotNull TipoVehiculo tipo,
        @NotNull @DecimalMin(value = "0.01") BigDecimal tarifaDiaria
) {}
