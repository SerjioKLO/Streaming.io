package cl.duoc.streamio.backend.controller;

import cl.duoc.streamio.backend.security.SessionManager;
import cl.duoc.streamio.backend.security.SessionManager.UserSession;
import cl.duoc.streamio.backend.service.OracleService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Controlador de consulta de estado de cuenta y suscripción del usuario autenticado.
 */
@RestController
@RequestMapping("/api")
public class CuentaController {

    private final OracleService oracleService;
    private final SessionManager sessionManager;

    public CuentaController(OracleService oracleService, SessionManager sessionManager) {
        this.oracleService = oracleService;
        this.sessionManager = sessionManager;
    }

    @GetMapping("/cuenta")
    public Map<String, Object> obtenerEstadoCuenta(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam(defaultValue = "0") double descuento
    ) {
        UserSession session = sessionManager.validar(authHeader);
        return oracleService.obtenerEstadoCuenta(session.id(), descuento);
    }
}
