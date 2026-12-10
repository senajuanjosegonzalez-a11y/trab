package com.alquiler.config;

import com.alquiler.model.TipoVehiculo;
import com.alquiler.model.Vehiculo;
import com.alquiler.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final VehiculoRepository vehiculoRepository;

    @Override
    public void run(String... args) {
        if (vehiculoRepository.count() > 0) return;

        vehiculoRepository.saveAll(List.of(
                v("Toyota", "Corolla 2023", "ABC123", TipoVehiculo.CARRO, "180000"),
                v("Mazda", "CX-30 2024", "DEF456", TipoVehiculo.CARRO, "250000"),
                v("Renault", "Duster 2022", "GHI789", TipoVehiculo.CARRO, "200000"),
                v("Chevrolet", "Spark GT 2021", "JKL012", TipoVehiculo.CARRO, "120000"),
                v("Yamaha", "FZ 150", "MNO34A", TipoVehiculo.MOTO, "60000"),
                v("Honda", "CB 190R", "PQR56B", TipoVehiculo.MOTO, "75000"),
                v("Suzuki", "Gixxer 250", "STU78C", TipoVehiculo.MOTO, "85000"),
                v("AKT", "NKD 125", "VWX90D", TipoVehiculo.MOTO, "45000")
        ));
        log.info("Datos de prueba cargados: {} vehículos", vehiculoRepository.count());
    }

    private Vehiculo v(String marca, String modelo, String placa, TipoVehiculo tipo, String tarifa) {
        return Vehiculo.builder().marca(marca).modelo(modelo).placa(placa)
                .tipo(tipo).tarifaDiaria(new BigDecimal(tarifa)).disponible(true).build();
    }
}
