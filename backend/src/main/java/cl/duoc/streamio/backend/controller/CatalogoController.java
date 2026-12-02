package cl.duoc.streamio.backend.controller;

import cl.duoc.streamio.backend.security.SessionManager;
import cl.duoc.streamio.backend.security.SessionManager.UserSession;
import cl.duoc.streamio.backend.service.MongoService;
import cl.duoc.streamio.backend.service.OracleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/**
 * Controlador público y de reproducción del catálogo híbrido MongoDB + Oracle.
 */
@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final MongoService mongoService;
    private final OracleService oracleService;
    private final SessionManager sessionManager;

    public CatalogoController(
            MongoService mongoService,
            OracleService oracleService,
            SessionManager sessionManager
    ) {
        this.mongoService = mongoService;
        this.oracleService = oracleService;
        this.sessionManager = sessionManager;
    }

    @GetMapping("/catalogo")
    public List<Map<String, Object>> buscarCatalogo(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String genero,
            @RequestParam(required = false) Long idPerfil
    ) {
        List<Map<String, Object>> items = mongoService.buscarCatalogo(q, tipo, genero);
        Map<Long, Double> notas = oracleService.obtenerNotasContenido();
        Map<Long, String> aptitud = idPerfil != null
                ? oracleService.obtenerAptitudPorPerfil(idPerfil)
                : Map.of();

        for (Map<String, Object> item : items) {
            enrichWithOracleData(item, notas, aptitud, idPerfil != null);
        }
        return items;
    }

    @GetMapping("/generos")
    public List<String> listarGeneros() {
        return mongoService.listarGeneros();
    }

    @GetMapping("/contenido/{id}")
    public Map<String, Object> obtenerDetalle(
            @PathVariable String id,
            @RequestParam(required = false) Long idPerfil
    ) {
        Map<String, Object> detalle = mongoService.obtenerDetalle(id);
        Map<Long, Double> notas = oracleService.obtenerNotasContenido();
        Map<Long, String> aptitud = idPerfil != null
                ? oracleService.obtenerAptitudPorPerfil(idPerfil)
                : Map.of();
        enrichWithOracleData(detalle, notas, aptitud, idPerfil != null);
        return detalle;
    }

    @PostMapping("/reproducir")
    public ResponseEntity<Map<String, Object>> reproducir(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, Object> body
    ) {
        UserSession session = sessionManager.validar(authHeader);
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos de reproducción requeridos");
        }

        Long idPerfil = extractLong(body, "idPerfil", "id_perfil");
        if (idPerfil == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar idPerfil");
        }
        if (!oracleService.validarPerfilDelUsuario(idPerfil, session.id())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "El perfil no pertenece al usuario autenticado");
        }

        Long idOracle = resolveIdOracle(body);
        if (idOracle == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El contenido no posee id_oracle vinculado para registrar reproducción"
            );
        }

        Map<String, Object> resultado = oracleService.registrarReproduccion(idPerfil, idOracle);
        int codigo = ((Number) resultado.getOrDefault("codigo", -1)).intValue();
        if (codigo != 0) {
            String mensaje = String.valueOf(resultado.getOrDefault("mensaje", "No se pudo registrar la reproducción"));
            return ResponseEntity.badRequest().body(Map.of(
                    "codigo", codigo,
                    "mensaje", mensaje,
                    "error", mensaje
            ));
        }

        return ResponseEntity.ok(resultado);
    }

    private Long resolveIdOracle(Map<String, Object> body) {
        String mongoId = extractString(body, "idContenido", "contenidoId", "id", "id_mongo");
        if (mongoId != null && !mongoId.isBlank()) {
            Map<String, Object> doc = mongoService.obtenerDetalle(mongoId);
            Object idOracleObj = doc.get("id_oracle");
            return idOracleObj instanceof Number n ? n.longValue() : null;
        }
        return extractLong(body, "id_oracle", "idOracle");
    }

    private static void enrichWithOracleData(
            Map<String, Object> doc,
            Map<Long, Double> notas,
            Map<Long, String> aptitud,
            boolean includeAptitud
    ) {
        Object idOracleObj = doc.get("id_oracle");
        Long idOracle = idOracleObj instanceof Number n ? n.longValue() : null;
        doc.put("nota", idOracle != null ? notas.get(idOracle) : null);
        if (includeAptitud) {
            doc.put("apto", idOracle != null ? aptitud.get(idOracle) : null);
        }
    }

    private static Long extractLong(Map<String, Object> body, String... keys) {
        for (String key : keys) {
            Object val = body.get(key);
            if (val instanceof Number n) {
                return n.longValue();
            }
            if (val instanceof String s && !s.isBlank()) {
                try {
                    return Long.parseLong(s.trim());
                } catch (NumberFormatException ignored) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valor numérico inválido para " + key);
                }
            }
        }
        return null;
    }

    private static String extractString(Map<String, Object> body, String... keys) {
        for (String key : keys) {
            Object val = body.get(key);
            if (val != null && !val.toString().isBlank()) {
                return val.toString().trim();
            }
        }
        return null;
    }
}
