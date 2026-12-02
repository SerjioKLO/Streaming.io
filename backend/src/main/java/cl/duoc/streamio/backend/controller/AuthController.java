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
import java.util.Map;

/**
 * Controlador de autenticación y gestión de perfiles de usuario.
 */
@RestController
@RequestMapping("/api")
public class AuthController {

    private final OracleService oracleService;
    private final SessionManager sessionManager;

    public AuthController(OracleService oracleService, SessionManager sessionManager) {
        this.oracleService = oracleService;
        this.sessionManager = sessionManager;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Credenciales requeridas");
        }
        String email = body.get("email");
        String clave = firstNonNull(body.get("clave"), body.get("contrasena"), body.get("password"));
        if (email == null || email.isBlank() || clave == null || clave.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe ingresar email y clave");
        }

        Map<String, Object> oracleRes = oracleService.login(email.trim(), clave);
        String estado = String.valueOf(oracleRes.get("estado"));
        int intentos = ((Number) oracleRes.getOrDefault("intentos", 0)).intValue();

        if (!"OK".equals(estado)) {
            String errorMsg = switch (estado) {
                case "BLOQUEADA" -> "Cuenta bloqueada por exceder intentos fallidos";
                case "CLAVE_INCORRECTA" -> "Clave incorrecta";
                default -> "Usuario no existe";
            };
            Map<String, Object> errorBody = new LinkedHashMap<>();
            errorBody.put("estado", estado);
            errorBody.put("intentos", intentos);
            errorBody.put("error", errorMsg);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorBody);
        }

        Long idUsuario = ((Number) oracleRes.get("id_usuario")).longValue();
        String token = sessionManager.crearSesion(idUsuario, email);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("token", token);
        response.put("id_usuario", idUsuario);
        response.put("email", email.trim().toLowerCase());
        response.put("admin", sessionManager.esAdmin(email));
        response.put("estado", estado);
        response.put("intentos", intentos);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/perfiles")
    public List<Map<String, Object>> listarPerfiles(
            @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        UserSession session = sessionManager.validar(authHeader);
        return oracleService.listarPerfiles(session.id());
    }

    @PostMapping("/perfiles")
    public ResponseEntity<Map<String, Object>> crearPerfil(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, Object> body
    ) {
        UserSession session = sessionManager.validar(authHeader);
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos de perfil requeridos");
        }

        Object nombreObj = body.containsKey("nombre") ? body.get("nombre") : body.get("nombre_perfil");
        String nombre = nombreObj != null ? nombreObj.toString().trim() : "";
        if (nombre.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre del perfil es obligatorio");
        }

        Object infantilObj = body.containsKey("infantil") ? body.get("infantil") : body.get("es_infantil");
        boolean infantil = parseBooleanFlag(infantilObj);

        Map<String, Object> created = oracleService.crearPerfil(session.id(), nombre, infantil);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    private static String firstNonNull(String... values) {
        for (String value : values) {
            if (value != null) {
                return value;
            }
        }
        return null;
    }

    private static boolean parseBooleanFlag(Object value) {
        if (value instanceof Boolean b) {
            return b;
        }
        if (value instanceof Number n) {
            return n.intValue() == 1;
        }
        if (value != null) {
            String str = value.toString().trim().toLowerCase();
            return "true".equals(str) || "1".equals(str) || "s".equals(str);
        }
        return false;
    }
}
