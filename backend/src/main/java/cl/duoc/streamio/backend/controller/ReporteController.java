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
 * Controlador REST para indicadores KPI y reportes analíticos.
 */
@RestController
@RequestMapping("/api")
public class ReporteController {

    private final OracleService oracle;
    private final MongoService mongo;
    private final SessionManager sessions;

    public ReporteController(OracleService oracle, MongoService mongo, SessionManager sessions) {
        this.oracle = oracle;
        this.mongo = mongo;
        this.sessions = sessions;
    }

    @GetMapping("/kpis")
    public Map<String, Object> obtenerKpis(
            @RequestHeader(value = "Authorization", required = false) String auth
    ) {
        sessions.validar(auth);
        Map<String, Object> kpis = new LinkedHashMap<>(oracle.obtenerKpisOracle());
        kpis.put("titulos", mongo.contarDisponibles());
        return kpis;
    }

    @GetMapping("/reportes/ranking")
    public List<Map<String, Object>> obtenerRanking(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(defaultValue = "5") int top
    ) {
        sessions.validar(auth);
        return oracle.obtenerRanking(top);
    }

    @GetMapping("/reportes/cuentas")
    public List<Map<String, Object>> obtenerInformeCuentas(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(required = false) Long plan
    ) {
        sessions.validarAdmin(auth);
        return oracle.obtenerInformeCuentas(plan);
    }

    @GetMapping("/reportes/anual")
    public Map<String, Object> obtenerReporteAnual(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(defaultValue = "10") int top,
            @RequestParam(defaultValue = "2023") int anio
    ) {
        sessions.validar(auth);
        return Map.of("lineas", oracle.ejecutarReporteAnual(top, anio));
    }
}
