package cl.duoc.streamio.backend.service;

import oracle.jdbc.OracleTypes;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.CallableStatementCallback;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.Reader;
import java.math.BigDecimal;
import java.sql.CallableStatement;
import java.sql.Clob;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Types;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Servicio JDBC/PL-SQL para interactuar con Oracle Autonomous Database.
 */
@Service
public class OracleService {

    private static final String DEFAULT_AVATAR_URL = "http://avatar/default.png";

    private final JdbcTemplate jdbcTemplate;

    public OracleService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Ejecuta sp_login(email, clave, OUT id, OUT estado, OUT intentos).
     */
    public Map<String, Object> login(String email, String clave) {
        return jdbcTemplate.execute(
                (Connection con) -> {
                    CallableStatement cs = con.prepareCall("{call sp_login(?, ?, ?, ?, ?)}");
                    cs.setString(1, email);
                    cs.setString(2, clave);
                    cs.registerOutParameter(3, Types.NUMERIC);
                    cs.registerOutParameter(4, Types.VARCHAR);
                    cs.registerOutParameter(5, Types.NUMERIC);
                    return cs;
                },
                (CallableStatementCallback<Map<String, Object>>) cs -> {
                    cs.execute();
                    BigDecimal idBd = cs.getBigDecimal(3);
                    String estado = cs.getString(4);
                    BigDecimal intentosBd = cs.getBigDecimal(5);

                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("id", idBd != null ? idBd.longValue() : null);
                    result.put("estado", estado);
                    result.put("intentos", intentosBd != null ? intentosBd.intValue() : 0);
                    return result;
                }
        );
    }

    /**
     * Lista los perfiles pertenecientes al usuario indicado.
     */
    public List<Map<String, Object>> listarPerfiles(Long idUsuario) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_perfil, nombre_perfil, es_infantil FROM PERFIL WHERE USUARIO_id_usuario = ? ORDER BY id_perfil",
                idUsuario
        );
        return normalizeRows(rows);
    }

    /**
     * Valida que el perfil pertenezca al usuario; lanza 403 si no existe coincidencia.
     */
    public void validarPerfilDelUsuario(Long idPerfil, Long idUsuario) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_perfil FROM PERFIL WHERE id_perfil = ? AND USUARIO_id_usuario = ?",
                idPerfil,
                idUsuario
        );
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Perfil no válido");
        }
    }

    /**
     * Verifica cupo disponible y crea un nuevo perfil usando seq_perfil.NEXTVAL.
     */
    public List<Map<String, Object>> crearPerfil(Long idUsuario, String nombre, boolean infantil) {
        Integer cupo = jdbcTemplate.queryForObject(
                "SELECT pkg_gestion_streaming.fn_perfiles_disponibles(?) FROM dual",
                Integer.class,
                idUsuario
        );
        if (cupo == null || cupo < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tu plan no permite más perfiles");
        }

        jdbcTemplate.update(
                "INSERT INTO PERFIL (id_perfil, nombre_perfil, avatar_url, es_infantil, USUARIO_id_usuario) " +
                        "VALUES (seq_perfil.NEXTVAL, ?, ?, ?, ?)",
                nombre,
                DEFAULT_AVATAR_URL,
                infantil ? "1" : "0",
                idUsuario
        );
        return listarPerfiles(idUsuario);
    }

    /**
     * Obtiene el promedio de calificación por cada id_contenido.
     */
    public Map<Long, Double> obtenerNotasContenido() {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_contenido, fn_promedio_calificacion(id_contenido) AS nota FROM CONTENIDO"
        );
        Map<Long, Double> notas = new HashMap<>();
        for (Map<String, Object> row : normalizeRows(rows)) {
            Number id = (Number) row.get("id_contenido");
            Number nota = (Number) row.get("nota");
            if (id != null) {
                notas.put(id.longValue(), nota != null ? nota.doubleValue() : null);
            }
        }
        return notas;
    }

    /**
     * Obtiene la metadata relacional consolidada de CONTENIDO en Oracle indexada por id_contenido.
     */
    public Map<Long, Map<String, Object>> obtenerContenidosMetadata() {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT c.id_contenido, c.titulo, c.sinopsis, c.anio_lanzamiento, c.duracion_minutos, " +
                        "p.nombre AS productora, tc.nombre AS tipo_contenido, ce.nombre AS clasificacion_edad, " +
                        "fn_promedio_calificacion(c.id_contenido) AS nota " +
                        "FROM CONTENIDO c " +
                        "JOIN PRODUCTORA p ON p.id_productora = c.PRODUCTORA_id_productora " +
                        "JOIN TIPO_CONTENIDO tc ON tc.id_tipo_contenido = c.TIPO_CONTENIDO_id_tipo_contenido " +
                        "JOIN CLASIF_EDAD ce ON ce.id_clasif_edad = c.CLASIF_EDAD_id_clasif_edad"
        );
        Map<Long, Map<String, Object>> metadata = new HashMap<>();
        for (Map<String, Object> row : normalizeRows(rows)) {
            Number id = (Number) row.get("id_contenido");
            if (id != null) {
                metadata.put(id.longValue(), row);
            }
        }
        return metadata;
    }

    /**
     * Obtiene la metadata relacional de un contenido específico en Oracle por su id_contenido.
     */
    public Map<String, Object> obtenerContenidoMetadataPorId(Long idContenido) {
        if (idContenido == null) {
            return null;
        }
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT c.id_contenido, c.titulo, c.sinopsis, c.anio_lanzamiento, c.duracion_minutos, " +
                        "p.nombre AS productora, tc.nombre AS tipo_contenido, ce.nombre AS clasificacion_edad, " +
                        "fn_promedio_calificacion(c.id_contenido) AS nota " +
                        "FROM CONTENIDO c " +
                        "JOIN PRODUCTORA p ON p.id_productora = c.PRODUCTORA_id_productora " +
                        "JOIN TIPO_CONTENIDO tc ON tc.id_tipo_contenido = c.TIPO_CONTENIDO_id_tipo_contenido " +
                        "JOIN CLASIF_EDAD ce ON ce.id_clasif_edad = c.CLASIF_EDAD_id_clasif_edad " +
                        "WHERE c.id_contenido = ?",
                idContenido
        );
        if (rows.isEmpty()) {
            return null;
        }
        return normalizeRow(rows.getFirst());
    }

    /**
     * Obtiene el indicador de aptitud ('S'/'N') por cada contenido para el perfil dado.
     */
    public Map<Long, String> obtenerAptitudPorPerfil(Long idPerfil) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_contenido, pkg_gestion_streaming.fn_perfil_apto(?, id_contenido) AS apto FROM CONTENIDO",
                idPerfil
        );
        Map<Long, String> aptitud = new HashMap<>();
        for (Map<String, Object> row : normalizeRows(rows)) {
            Number id = (Number) row.get("id_contenido");
            Object apto = row.get("apto");
            if (id != null && apto != null) {
                aptitud.put(id.longValue(), apto.toString());
            }
        }
        return aptitud;
    }

    /**
     * Registra una reproducción mediante sp_registrar_reproduccion(perfil, contenido, OUT codigo, OUT mensaje).
     */
    public Map<String, Object> registrarReproduccion(Long idPerfil, Long idContenido) {
        return jdbcTemplate.execute(
                (Connection con) -> {
                    CallableStatement cs = con.prepareCall("{call sp_registrar_reproduccion(?, ?, ?, ?)}");
                    cs.setLong(1, idPerfil);
                    cs.setLong(2, idContenido);
                    cs.registerOutParameter(3, Types.NUMERIC);
                    cs.registerOutParameter(4, Types.VARCHAR);
                    return cs;
                },
                (CallableStatementCallback<Map<String, Object>>) cs -> {
                    cs.execute();
                    BigDecimal codigoBd = cs.getBigDecimal(3);
                    int codigo = codigoBd != null ? codigoBd.intValue() : -1;
                    String mensaje = cs.getString(4);
                    return Map.of(
                            "codigo", codigo,
                            "mensaje", mensaje != null ? mensaje : ""
                    );
                }
        );
    }

    /**
     * Obtiene los KPIs generales desde Oracle.
     */
    public Map<String, Object> obtenerKpisOracle() {
        Map<String, Object> row = jdbcTemplate.queryForMap(
                "SELECT fn_total_reproducciones AS reproducciones, " +
                        "(SELECT COUNT(*) FROM USUARIO) AS usuarios, " +
                        "(SELECT COUNT(*) FROM USUARIO WHERE bloqueado = '1') AS bloqueadas " +
                        "FROM dual"
        );
        return normalizeRow(row);
    }

    /**
     * Ejecuta sp_ranking_contenidos leyendo el SYS_REFCURSOR de salida.
     */
    public List<Map<String, Object>> obtenerRanking(int top) {
        return executeCursorProcedure(
                "{call sp_ranking_contenidos(?, ?)}",
                cs -> cs.setInt(1, top),
                2
        );
    }

    /**
     * Ejecuta sp_informe_cuentas leyendo el SYS_REFCURSOR de salida (idPlan opcional).
     */
    public List<Map<String, Object>> obtenerInformeCuentas(Long idPlan) {
        return executeCursorProcedure(
                "{call sp_informe_cuentas(?, ?)}",
                cs -> {
                    if (idPlan == null) {
                        cs.setNull(1, Types.NUMERIC);
                    } else {
                        cs.setLong(1, idPlan);
                    }
                },
                2
        );
    }

    /**
     * Habilita DBMS_OUTPUT, ejecuta SP_REPORTE_TOP_CONTENIDOS y lee línea por línea en la misma conexión.
     */
    public List<String> ejecutarReporteAnual(int top, int anio) {
        return jdbcTemplate.execute((ConnectionCallback<List<String>>) con -> {
            List<String> lines = new ArrayList<>();
            try (CallableStatement enable = con.prepareCall("{call DBMS_OUTPUT.ENABLE(1000000)}")) {
                enable.execute();
            }
            try {
                try (CallableStatement report = con.prepareCall("{call SP_REPORTE_TOP_CONTENIDOS(?, ?)}")) {
                    report.setInt(1, top);
                    report.setInt(2, anio);
                    report.execute();
                }
                try (CallableStatement getLine = con.prepareCall("{call DBMS_OUTPUT.GET_LINE(?, ?)}")) {
                    getLine.registerOutParameter(1, Types.VARCHAR);
                    getLine.registerOutParameter(2, Types.INTEGER);
                    while (true) {
                        getLine.execute();
                        if (getLine.getInt(2) != 0) {
                            break;
                        }
                        String line = getLine.getString(1);
                        lines.add(line != null ? line : "");
                    }
                }
            } finally {
                try (CallableStatement disable = con.prepareCall("{call DBMS_OUTPUT.DISABLE}")) {
                    disable.execute();
                } catch (SQLException ignored) {
                    // Evita ocultar excepciones principales al limpiar el buffer DBMS_OUTPUT
                }
            }
            return lines;
        });
    }

    /**
     * Obtiene datos del usuario/plan, calcula precio con descuento y audita perfiles.
     */
    public Map<String, Object> obtenerEstadoCuenta(Long idUsuario, double descuento) {
        List<Map<String, Object>> userRows = jdbcTemplate.queryForList(
                "SELECT u.id_usuario, u.email, u.fecha_registro, u.metodo_pago, " +
                        "p.id_plan_suscripcion AS id_plan, p.nombre AS nombre_plan, " +
                        "p.descripcion AS descripcion_plan, p.precio AS precio_base " +
                        "FROM USUARIO u " +
                        "JOIN PLAN_SUSCRIPCION p ON u.PLAN_SUSCRIPCION_id_plan_suscripcion = p.id_plan_suscripcion " +
                        "WHERE u.id_usuario = ?",
                idUsuario
        );
        if (userRows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado");
        }

        BigDecimal precioFinal = jdbcTemplate.queryForObject(
                "SELECT CALCULAR_PRECIO_SUSCRIPCION(?, ?) FROM dual",
                BigDecimal.class,
                idUsuario,
                descuento
        );

        Map<String, Object> auditoria = jdbcTemplate.execute(
                (Connection con) -> {
                    CallableStatement cs = con.prepareCall("{call pkg_gestion_streaming.sp_auditar_perfiles(?, ?, ?, ?)}");
                    cs.setLong(1, idUsuario);
                    cs.registerOutParameter(2, Types.NUMERIC);
                    cs.registerOutParameter(3, Types.NUMERIC);
                    cs.registerOutParameter(4, Types.VARCHAR);
                    return cs;
                },
                (CallableStatementCallback<Map<String, Object>>) cs -> {
                    cs.execute();
                    BigDecimal totalBd = cs.getBigDecimal(2);
                    BigDecimal limiteBd = cs.getBigDecimal(3);
                    Map<String, Object> audit = new LinkedHashMap<>();
                    audit.put("total", totalBd != null ? totalBd.intValue() : 0);
                    audit.put("limite", limiteBd != null ? limiteBd.intValue() : 0);
                    audit.put("cumple", cs.getString(4));
                    return audit;
                }
        );

        Map<String, Object> result = new LinkedHashMap<>(normalizeRow(userRows.getFirst()));
        result.put("descuento", descuento);
        result.put("precio_final", precioFinal);
        if (auditoria != null) {
            result.putAll(auditoria);
        }
        return result;
    }

    /**
     * Consulta las últimas 15 filas de AUDITORIA_USUARIO ordenadas por id_auditoria DESC.
     */
    public List<Map<String, Object>> listarAuditoria() {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_auditoria, operacion, fecha, usuario_bd " +
                        "FROM AUDITORIA_USUARIO ORDER BY id_auditoria DESC FETCH FIRST 15 ROWS ONLY"
        );
        return normalizeRows(rows);
    }

    /**
     * Ejecuta sp_desbloquear_cuentas para desbloquear todas las cuentas bloqueadas.
     */
    public void desbloquearCuentas() {
        jdbcTemplate.execute(
                (Connection con) -> con.prepareCall("{call sp_desbloquear_cuentas}"),
                (CallableStatementCallback<Void>) cs -> {
                    cs.execute();
                    return null;
                }
        );
    }

    private List<Map<String, Object>> executeCursorProcedure(
            String callSql,
            SqlBinder binder,
            int cursorParamIndex
    ) {
        return jdbcTemplate.execute(
                (Connection con) -> {
                    CallableStatement cs = con.prepareCall(callSql);
                    binder.bind(cs);
                    cs.registerOutParameter(cursorParamIndex, OracleTypes.CURSOR);
                    return cs;
                },
                (CallableStatementCallback<List<Map<String, Object>>>) cs -> {
                    cs.execute();
                    try (ResultSet rs = (ResultSet) cs.getObject(cursorParamIndex)) {
                        return resultSetToList(rs);
                    }
                }
        );
    }

    private static List<Map<String, Object>> resultSetToList(ResultSet rs) throws SQLException {
        List<Map<String, Object>> rows = new ArrayList<>();
        if (rs == null) {
            return rows;
        }
        ResultSetMetaData meta = rs.getMetaData();
        int columnCount = meta.getColumnCount();
        while (rs.next()) {
            Map<String, Object> row = new LinkedHashMap<>();
            for (int i = 1; i <= columnCount; i++) {
                String columnName = meta.getColumnLabel(i).toLowerCase(Locale.ROOT);
                row.put(columnName, rs.getObject(i));
            }
            rows.add(row);
        }
        return rows;
    }

    private static List<Map<String, Object>> normalizeRows(List<Map<String, Object>> rows) {
        List<Map<String, Object>> normalized = new ArrayList<>(rows.size());
        for (Map<String, Object> row : rows) {
            normalized.add(normalizeRow(row));
        }
        return normalized;
    }

    private static Map<String, Object> normalizeRow(Map<String, Object> row) {
        Map<String, Object> normalized = new LinkedHashMap<>();
        for (Map.Entry<String, Object> entry : row.entrySet()) {
            normalized.put(entry.getKey().toLowerCase(Locale.ROOT), convertOracleValue(entry.getValue()));
        }
        return normalized;
    }

    private static Object convertOracleValue(Object value) {
        if (value instanceof Clob clob) {
            try (Reader reader = clob.getCharacterStream()) {
                StringBuilder sb = new StringBuilder();
                char[] buf = new char[1024];
                int read;
                while ((read = reader.read(buf)) != -1) {
                    sb.append(buf, 0, read);
                }
                return sb.toString();
            } catch (SQLException | IOException e) {
                throw new IllegalStateException("Error al leer CLOB de Oracle", e);
            }
        }
        return value;
    }

    @FunctionalInterface
    private interface SqlBinder {
        void bind(CallableStatement cs) throws SQLException;
    }
}
