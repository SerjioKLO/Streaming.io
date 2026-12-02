package cl.duoc.streamio.backend.controller;

import cl.duoc.streamio.backend.security.SessionManager;
import cl.duoc.streamio.backend.service.MongoService;
import cl.duoc.streamio.backend.service.OracleService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Endpoints de KPIs globales y reportes analíticos desde Oracle y MongoDB.
 */
@RestController
@RequestMapping("/api")
public class ReporteController {

    private final OracleService oracleService;
    private final MongoService mongoService;
    private final SessionManager sessionManager;

    public ReporteController(
            OracleService oracleService,
            MongoService mongoService,
            SessionManager sessionManager
    ) {
        this.oracleService = oracleService;
        this.mongoService = mongoService;
        this.sessionManager = sessionManager;
    }

    @GetMapping("/kpis")
    public Map<String, Object> obtenerKpis() {
        Map<String, Object> kpis = new LinkedHashMap<>(oracleService.obtenerKpisOracle());
        long disponibles = mongoService.contarDisponibles();
        kpis.put("disponibles", disponibles);
        kpis.put("contenidos_disponibles", disponibles);
        return kpis;
    }

    @GetMapping("/reportes/ranking")
    public List<Map<String, Object>> obtenerRanking(@RequestParam(defaultValue = "5") int top) {
        return oracleService.obtenerRanking(top);
    }

    @GetMapping("/reportes/cuentas")
    public List<Map<String, Object>> obtenerInformeCuentas(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(required = false) Long idPlan
    ) {
        sessionManager.validarAdmin(authHeader);
        return oracleService.obtenerInformeCuentas(idPlan);
    }

    @GetMapping("/reportes/anual")
    public Map<String, Object> obtenerReporteAnual(
            @RequestParam(defaultValue = "5") int top,
            @RequestParam(defaultValue = "2023") int anio
    ) {
        List<String> lineas = oracleService.ejecutarReporteAnual(top, anio);
        return Map.of(
                "top", top,
                "anio", anio,
                "lineas", lineas
        );
    }
}
