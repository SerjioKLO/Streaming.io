package cl.duoc.streamio.backend.controller;

import cl.duoc.streamio.backend.security.SessionManager;
import cl.duoc.streamio.backend.service.MongoService;
import cl.duoc.streamio.backend.service.OracleService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final OracleService oracle;
    private final MongoService mongo;
    private final SessionManager sessions;

    public AdminController(OracleService oracle, MongoService mongo, SessionManager sessions) {
        this.oracle = oracle;
        this.mongo = mongo;
        this.sessions = sessions;
    }

    @GetMapping("/auditoria")
    public List<Map<String, Object>> auditoria(@RequestHeader(value = "Authorization", required = false) String auth) {
        sessions.validarAdmin(auth);
        return oracle.listarAuditoria();
    }

    @PostMapping("/desbloquear")
    public Map<String, String> desbloquear(@RequestHeader("Authorization") String auth) {
        sessions.validarAdmin(auth);
        oracle.desbloquearCuentas();
        return Map.of("mensaje", "Todas las cuentas bloqueadas han sido reactivadas");
    }

    @PostMapping("/contenidos")
    public Map<String, String> crear(
            @RequestHeader("Authorization") String auth,
            @RequestBody Map<String, Object> body) {
        sessions.validarAdmin(auth);
        return Map.of("_id", mongo.crearContenido(body));
    }

    @PutMapping("/contenidos/{id}")
    public Map<String, Long> actualizar(
            @RequestHeader("Authorization") String auth,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        sessions.validarAdmin(auth);
        return Map.of("modificados", mongo.actualizarContenido(id, body));
    }

    @DeleteMapping("/contenidos/{id}")
    public Map<String, Long> eliminar(
            @RequestHeader("Authorization") String auth,
            @PathVariable String id) {
        sessions.validarAdmin(auth);
        return Map.of("eliminados", mongo.eliminarContenido(id));
    }
}