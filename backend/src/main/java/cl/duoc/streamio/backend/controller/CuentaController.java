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
 * Controlador REST para consultar el estado de cuenta del usuario autenticado.
 */
@RestController
@RequestMapping("/api")
public class CuentaController {

    private final OracleService oracle;
    private final SessionManager sessions;

    public CuentaController(OracleService oracle, SessionManager sessions) {
        this.oracle = oracle;
        this.sessions = sessions;
    }

    @GetMapping("/cuenta")
    public Map<String, Object> obtenerCuenta(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(defaultValue = "0") double descuento
    ) {
        UserSession user = sessions.validar(auth);
        return oracle.obtenerEstadoCuenta(user.id(), descuento);
    }
}
