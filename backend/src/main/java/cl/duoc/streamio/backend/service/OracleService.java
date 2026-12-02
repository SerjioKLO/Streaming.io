package cl.duoc.streamio.backend.service;

import oracle.jdbc.OracleTypes;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.CallableStatementCallback;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.sql.CallableStatement;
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
 * Servicio de integración con Oracle Autonomous Database mediante JDBC y PL/SQL.
 */
@Service
public class OracleService {

    private static final String DEFAULT_AVATAR_URL = "http://avatar/default.png";

    private final JdbcTemplate jdbcTemplate;

    public OracleService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Ejecuta sp_login para autenticar al usuario y controlar intentos fallidos/bloqueo.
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
                    BigDecimal intentosBd = cs.getBigDecimal(5);

                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("id_usuario", idBd != null ? idBd.longValue() : null);
                    result.put("estado", cs.getString(4));
                    result.put("intentos", intentosBd != null ? intentosBd.intValue() : 0);
                    return result;
                }
        );
    }

    /**
     * Lista los perfiles asociados a un usuario.
     */
    public List<Map<String, Object>> listarPerfiles(Long idUsuario) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_perfil, nombre_perfil, avatar_url, es_infantil FROM PERFIL WHERE USUARIO_id_usuario = ? ORDER BY id_perfil",
                idUsuario
        );
        return normalizeRows(rows);
    }

    /**
     * Verifica si un perfil pertenece al usuario autenticado.
     */
    public boolean validarPerfilDelUsuario(Long idPerfil, Long idUsuario) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM PERFIL WHERE id_perfil = ? AND USUARIO_id_usuario = ?",
                Integer.class,
                idPerfil,
                idUsuario
        );
        return count != null && count > 0;
    }

    /**
     * Valida cupo disponible con pkg_gestion_streaming.fn_perfiles_disponibles e inserta un nuevo perfil.
     */
    public Map<String, Object> crearPerfil(Long idUsuario, String nombre, boolean infantil) {
        Integer cupo = jdbcTemplate.queryForObject(
                "SELECT pkg_gestion_streaming.fn_perfiles_disponibles(?) FROM dual",
                Integer.class,
                idUsuario
        );
        if (cupo == null || cupo < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Has alcanzado el límite de perfiles disponibles para tu plan"
            );
        }

        jdbcTemplate.update(
                "INSERT INTO PERFIL (id_perfil, nombre_perfil, avatar_url, es_infantil, USUARIO_id_usuario) " +
                        "VALUES (seq_perfil.NEXTVAL, ?, ?, ?, ?)",
                nombre,
                DEFAULT_AVATAR_URL,
                infantil ? "1" : "0",
                idUsuario
        );

        List<Map<String, Object>> created = jdbcTemplate.queryForList(
                "SELECT id_perfil, nombre_perfil, avatar_url, es_infantil FROM PERFIL " +
                        "WHERE USUARIO_id_usuario = ? ORDER BY id_perfil DESC FETCH FIRST 1 ROW ONLY",
                idUsuario
        );
        return created.isEmpty() ? Map.of("nombre_perfil", nombre, "es_infantil", infantil ? "1" : "0") : normalizeRow(created.getFirst());
    }

    /**
     * Obtiene la calificación promedio por cada id_contenido usando fn_promedio_calificacion.
     */
    public Map<Long, Double> obtenerNotasContenido() {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_contenido, fn_promedio_calificacion(id_contenido) AS nota FROM CONTENIDO"
        );
        Map<Long, Double> notas = new HashMap<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> norm = normalizeRow(row);
            Number id = (Number) norm.get("id_contenido");
            Number nota = (Number) norm.get("nota");
            if (id != null) {
                notas.put(id.longValue(), nota != null ? nota.doubleValue() : null);
            }
        }
        return notas;
    }

    /**
     * Evalúa aptitud parental por contenido para un perfil usando pkg_gestion_streaming.fn_perfil_apto.
     */
    public Map<Long, String> obtenerAptitudPorPerfil(Long idPerfil) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_contenido, pkg_gestion_streaming.fn_perfil_apto(?, id_contenido) AS apto FROM CONTENIDO",
                idPerfil
        );
        Map<Long, String> aptitud = new HashMap<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> norm = normalizeRow(row);
            Number id = (Number) norm.get("id_contenido");
            Object apto = norm.get("apto");
            if (id != null && apto != null) {
                aptitud.put(id.longValue(), apto.toString());
            }
        }
        return aptitud;
    }

    /**
     * Registra una reproducción en historial mediante sp_registrar_reproduccion.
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
                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("codigo", codigoBd != null ? codigoBd.intValue() : -1);
                    result.put("mensaje", cs.getString(4));
                    return result;
                }
        );
    }

    /**
     * Obtiene los KPIs globales desde Oracle.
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
     * Habilita DBMS_OUTPUT, ejecuta SP_REPORTE_TOP_CONTENIDOS y lee las líneas generadas en la misma conexión.
     */
    public List<String> ejecutarReporteAnual(int top, int anio) {
        return jdbcTemplate.execute((ConnectionCallback<List<String>>) con -> {
            List<String> lines = new ArrayList<>();
            try (CallableStatement enable = con.prepareCall("{call DBMS_OUTPUT.ENABLE(?)}")) {
                enable.setInt(1, 1_000_000);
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
                    // Ignorar fallo al limpiar buffer DBMS_OUTPUT
                }
            }
            return lines;
        });
    }

    /**
     * Consulta datos del usuario/plan, calcula precio con descuento y audita perfiles.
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
                    audit.put("total_perfiles", totalBd != null ? totalBd.intValue() : 0);
                    audit.put("limite_perfiles", limiteBd != null ? limiteBd.intValue() : 0);
                    audit.put("cumple_plan", cs.getString(4));
                    return audit;
                }
        );

        Map<String, Object> estadoCuenta = new LinkedHashMap<>(normalizeRow(userRows.getFirst()));
        estadoCuenta.put("descuento", descuento);
        estadoCuenta.put("precio_final", precioFinal);
        if (auditoria != null) {
            estadoCuenta.putAll(auditoria);
        }
        return estadoCuenta;
    }

    /**
     * Lista las últimas 15 filas de AUDITORIA_USUARIO.
     */
    public List<Map<String, Object>> listarAuditoria() {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id_auditoria, operacion, fecha, usuario_bd " +
                        "FROM AUDITORIA_USUARIO ORDER BY id_auditoria DESC FETCH FIRST 15 ROWS ONLY"
        );
        return normalizeRows(rows);
    }

    /**
     * Ejecuta sp_desbloquear_cuentas para restablecer cuentas bloqueadas.
     */
    public Map<String, Object> desbloquearCuentas() {
        jdbcTemplate.execute(
                (Connection con) -> con.prepareCall("{call sp_desbloquear_cuentas}"),
                (CallableStatementCallback<Void>) cs -> {
                    cs.execute();
                    return null;
                }
        );
        return Map.of("mensaje", "Cuentas desbloqueadas correctamente");
    }

    private List<Map<String, Object>> executeCursorProcedure(
            String callSql,
            SqlBinder binder,
            int cursorIndex
    ) {
        return jdbcTemplate.execute(
                (Connection con) -> {
                    CallableStatement cs = con.prepareCall(callSql);
                    binder.bind(cs);
                    cs.registerOutParameter(cursorIndex, OracleTypes.CURSOR);
                    return cs;
                },
                (CallableStatementCallback<List<Map<String, Object>>>) cs -> {
                    cs.execute();
                    try (ResultSet rs = (ResultSet) cs.getObject(cursorIndex)) {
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
                String label = meta.getColumnLabel(i).toLowerCase(Locale.ROOT);
                row.put(label, rs.getObject(i));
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
            normalized.put(entry.getKey().toLowerCase(Locale.ROOT), entry.getValue());
        }
        return normalized;
    }

    @FunctionalInterface
    private interface SqlBinder {
        void bind(CallableStatement cs) throws SQLException;
    }
}
