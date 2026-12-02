package cl.duoc.streamio.backend.controller;

import cl.duoc.streamio.backend.security.SessionManager;
import cl.duoc.streamio.backend.security.SessionManager.UserSession;
import cl.duoc.streamio.backend.service.MongoService;
import cl.duoc.streamio.backend.service.OracleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST para exploración del catálogo y registro de reproducciones.
 */
@RestController
@RequestMapping("/api")
public class CatalogoController {

    private final OracleService oracle;
    private final MongoService mongo;
    private final SessionManager sessions;

    public CatalogoController(OracleService oracle, MongoService mongo, SessionManager sessions) {
        this.oracle = oracle;
        this.mongo = mongo;
        this.sessions = sessions;
    }

    @GetMapping("/catalogo")
    public List<Map<String, Object>> buscarCatalogo(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String genero,
            @RequestParam(required = false) Long perfil
    ) {
        UserSession user = sessions.validar(auth);
        List<Map<String, Object>> catalogo = mongo.buscarCatalogo(q, tipo, genero);
        Map<Long, Double> notas = oracle.obtenerNotasContenido();

        Map<Long, String> aptos = Map.of();
        if (perfil != null) {
            oracle.validarPerfilDelUsuario(perfil, user.id());
            aptos = oracle.obtenerAptitudPorPerfil(perfil);
        }

        for (Map<String, Object> doc : catalogo) {
            Object idOracleObj = doc.get("id_oracle");
            Long idOracle = idOracleObj instanceof Number n ? n.longValue() : null;
            doc.put("nota", idOracle != null ? notas.get(idOracle) : null);
            doc.put("restringido", idOracle != null && "N".equals(aptos.get(idOracle)));
        }
        return catalogo;
    }

    @GetMapping("/generos")
    public List<String> listarGeneros(
            @RequestHeader(value = "Authorization", required = false) String auth
    ) {
        sessions.validar(auth);
        return mongo.listarGeneros();
    }

    @GetMapping("/contenido/{id}")
    public Map<String, Object> obtenerDetalle(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @PathVariable String id
    ) {
        sessions.validar(auth);
        return mongo.obtenerDetalle(id);
    }

    @PostMapping("/reproducir")
    public ResponseEntity<Map<String, Object>> reproducir(
            @RequestHeader(value = "Authorization", required = false) String auth,
            @RequestBody Map<String, Object> body
    ) {
        UserSession user = sessions.validar(auth);
        if (body == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "El cuerpo de la solicitud es obligatorio"));
        }

        Number perfilNum = body.get("perfil") instanceof Number n ? n : null;
        if (perfilNum == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "El campo perfil es obligatorio"));
        }
        Long idPerfil = perfilNum.longValue();
        oracle.validarPerfilDelUsuario(idPerfil, user.id());

        Number idOracleNum = body.get("id_oracle") instanceof Number n ? n : null;
        if (idOracleNum == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "El título solo existe en MongoDB y no está vinculado a Oracle")
            );
        }

        Map<String, Object> resultado = oracle.registrarReproduccion(idPerfil, idOracleNum.longValue());
        int codigo = ((Number) resultado.get("codigo")).intValue();
        String mensaje = String.valueOf(resultado.get("mensaje"));

        if (codigo == 0) {
            return ResponseEntity.ok(Map.of("mensaje", mensaje));
        }
        return ResponseEntity.badRequest().body(Map.of("error", mensaje, "codigo", codigo));
    }
}
