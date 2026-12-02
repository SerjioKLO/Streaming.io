package cl.duoc.streamio.backend.controller;

import cl.duoc.streamio.backend.security.SessionManager;
import cl.duoc.streamio.backend.security.SessionManager.UserSession;
import cl.duoc.streamio.backend.service.OracleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Controlador REST de autenticación y gestión de perfiles.
 */
@RestController
@RequestMapping("/api")
public class AuthController {

    private final OracleService oracle;
    private final SessionManager sessions;

    public AuthController(OracleService oracle, SessionManager sessions) {
        this.oracle = oracle;
        this.sessions = sessions;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe enviar email y clave");
        }
        String email = body.get("email");
        String clave = body.get("clave");
        if (email == null || email.isBlank() || clave == null || clave.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe enviar email y clave");
        }

        Map<String, Object> resultado = oracle.login(email.trim(), clave);
        String estado = String.valueOf(resultado.get("estado"));
        int intentos = ((Number) resultado.getOrDefault("intentos", 0)).intValue();

        if (!"OK".equals(estado)) {
            String msg = switch (estado) {
                case "NO_EXISTE" -> "La cuenta no existe";
                case "BLOQUEADA" -> "Cuenta bloqueada por 3 intentos fallidos";
                default -> "Clave incorrecta (intento " + intentos + " de 3)";
            };
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", msg, "estado", estado));
        }

        Long id = ((Number) resultado.get("id")).longValue();
        String emailNormalizado = email.trim().toLowerCase(Locale.ROOT);
        String token = sessions.crearSesion(id, emailNormalizado);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("token", token);
        response.put("email", emailNormalizado);
        response.put("admin", sessions.esAdmin(emailNormalizado));
        response.put("perfiles", oracle.listarPerfiles(id));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/perfiles")
    public List<Map<String, Object>> listarPerfiles(
            @RequestHeader(value = "Authorization", required = false) String auth
    ) {
        UserSession user = sessions.validar(auth);
        return oracle.listarPerfiles(user.id());
    }

    @PostMapping("/perfiles")
    public List<Map<String, Object>> crearPerfil(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestBody Map<String, Object> body
    ) {
        UserSession user = sessions.validar(auth);
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El cuerpo de la solicitud es obligatorio");
        }
        Object nombreObj = body.get("nombre");
        String nombre = nombreObj != null ? nombreObj.toString().trim() : "";
        if (nombre.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre del perfil es obligatorio");
        }

        Object infantilObj = body.get("infantil");
        boolean infantil = infantilObj instanceof Boolean b && b;
        return oracle.crearPerfil(user.id(), nombre, infantil);
    }
}
