-- ============ FUNCIONES (con y sin parametros) ============
-- Sin parametros: KPI del dashboard
CREATE OR REPLACE FUNCTION fn_total_reproducciones RETURN NUMBER IS
  v_total NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_total FROM HISTORIAL_REPRODUCCION;
  RETURN v_total;
END fn_total_reproducciones;
/
-- Con parametros: se usa dentro de un SELECT (catalogo) y en otros bloques PL/SQL
CREATE OR REPLACE FUNCTION fn_promedio_calificacion (p_id_contenido IN NUMBER) RETURN NUMBER IS
  v_prom NUMBER;
BEGIN
  SELECT ROUND(AVG(puntuacion), 1) INTO v_prom FROM CALIFICACION WHERE CONTENIDO_id_contenido = p_id_contenido;
  RETURN v_prom;               -- AVG sin filas devuelve NULL (no lanza excepcion)
END fn_promedio_calificacion;
/
-- ============ PROCEDIMIENTOS ============
-- Sin parametros: desbloquea todas las cuentas (accion de administrador)
CREATE OR REPLACE PROCEDURE sp_desbloquear_cuentas IS
BEGIN
  UPDATE USUARIO SET intentos_fallidos = 0, bloqueado = '0' WHERE bloqueado = '1';
END sp_desbloquear_cuentas;
/
-- Login: valida clave, cuenta intentos fallidos. El TRIGGER trg_bloqueo_cuenta bloquea al 3er intento.
CREATE OR REPLACE PROCEDURE sp_login (
  p_email IN VARCHAR2, p_contrasena IN VARCHAR2,
  p_id_usuario OUT NUMBER, p_estado OUT VARCHAR2, p_intentos OUT NUMBER
) AS
  v_clave USUARIO.contrasena%TYPE; v_bloq USUARIO.bloqueado%TYPE;
BEGIN
  SELECT id_usuario, contrasena, bloqueado, intentos_fallidos
    INTO p_id_usuario, v_clave, v_bloq, p_intentos
    FROM USUARIO WHERE LOWER(email) = LOWER(TRIM(p_email));
  IF v_bloq = '1' THEN
    p_estado := 'BLOQUEADA';
  ELSIF v_clave = p_contrasena THEN
    IF p_intentos > 0 THEN UPDATE USUARIO SET intentos_fallidos = 0 WHERE id_usuario = p_id_usuario; END IF;
    p_intentos := 0; p_estado := 'OK';
  ELSE
    UPDATE USUARIO SET intentos_fallidos = intentos_fallidos + 1 WHERE id_usuario = p_id_usuario;
    SELECT intentos_fallidos, bloqueado INTO p_intentos, v_bloq FROM USUARIO WHERE id_usuario = p_id_usuario;
    p_estado := CASE WHEN v_bloq = '1' THEN 'BLOQUEADA' ELSE 'CLAVE_INCORRECTA' END;
  END IF;
EXCEPTION
  WHEN NO_DATA_FOUND THEN p_id_usuario := NULL; p_estado := 'NO_EXISTE'; p_intentos := 0;  -- excepcion predefinida
END sp_login;
/
-- Registra una reproduccion. El TRIGGER de control parental puede rechazarla (ORA-20010).
CREATE OR REPLACE PROCEDURE sp_registrar_reproduccion (
  p_id_perfil IN NUMBER, p_id_contenido IN NUMBER, p_codigo OUT NUMBER, p_mensaje OUT VARCHAR2
) AS
  e_parental EXCEPTION;                       -- excepcion definida por el usuario
  PRAGMA EXCEPTION_INIT(e_parental, -20010);  -- asociada al codigo que lanza el trigger
  v_cap CAPITULO.id_capitulo%TYPE; v_aud CAPITULO.PISTA_AUDIO_id_audio%TYPE;
BEGIN
  SELECT id_capitulo, PISTA_AUDIO_id_audio INTO v_cap, v_aud
    FROM CAPITULO WHERE CONTENIDO_id_contenido = p_id_contenido
    ORDER BY numero_episodio FETCH FIRST 1 ROW ONLY;
  INSERT INTO HISTORIAL_REPRODUCCION (id_historial, segundo_actual, completado, fecha_ultima_reproduccion,
         PERFIL_id_perfil, CAPITULO_id_capitulo, CAPITULO_PISTA_AUDIO_id_audio, CAPITULO_CONTENIDO_id_contenido)
  VALUES (seq_historial.NEXTVAL, 0, '0', SYSDATE, p_id_perfil, v_cap, v_aud, p_id_contenido);
  p_codigo := 0; p_mensaje := 'Reproduccion registrada';
EXCEPTION
  WHEN NO_DATA_FOUND THEN p_codigo := 1; p_mensaje := 'El titulo no tiene capitulos registrados';
  WHEN e_parental    THEN p_codigo := 2; p_mensaje := SUBSTR(SQLERRM, INSTR(SQLERRM, ':') + 2);
  WHEN OTHERS        THEN p_codigo := 3; p_mensaje := 'Error: ' || SQLERRM;
END sp_registrar_reproduccion;
/
-- RECORD + VARRAY: ranking de contenidos mas vistos (cada fila del cursor va a un RECORD y luego al VARRAY)
CREATE OR REPLACE PROCEDURE sp_ranking_contenidos (p_top IN NUMBER DEFAULT 5, p_resultado OUT SYS_REFCURSOR) AS
  TYPE t_fila IS RECORD (id_contenido CONTENIDO.id_contenido%TYPE, titulo CONTENIDO.titulo%TYPE,
                         tipo TIPO_CONTENIDO.nombre%TYPE, reproducciones NUMBER);
  r_fila t_fila;
  v_ranking t_varray_ranking := t_varray_ranking();
  CURSOR c_top IS
    SELECT c.id_contenido, c.titulo, tc.nombre, COUNT(h.id_historial)
      FROM CONTENIDO c
      JOIN TIPO_CONTENIDO tc ON tc.id_tipo_contenido = c.TIPO_CONTENIDO_id_tipo_contenido
      JOIN HISTORIAL_REPRODUCCION h ON h.CAPITULO_CONTENIDO_id_contenido = c.id_contenido
     GROUP BY c.id_contenido, c.titulo, tc.nombre
     ORDER BY COUNT(h.id_historial) DESC, c.titulo;
  e_top_invalido EXCEPTION;
BEGIN
  IF p_top IS NULL OR p_top < 1 OR p_top > 10 THEN RAISE e_top_invalido; END IF;
  OPEN c_top;
  LOOP
    FETCH c_top INTO r_fila;
    EXIT WHEN c_top%NOTFOUND OR v_ranking.COUNT >= p_top;
    v_ranking.EXTEND;
    v_ranking(v_ranking.COUNT) := t_obj_ranking(v_ranking.COUNT, r_fila.id_contenido, r_fila.titulo, r_fila.tipo, r_fila.reproducciones);
  END LOOP;
  CLOSE c_top;
  OPEN p_resultado FOR SELECT puesto, id_contenido, titulo, tipo, reproducciones FROM TABLE(v_ranking) ORDER BY puesto;
EXCEPTION
  WHEN e_top_invalido THEN RAISE_APPLICATION_ERROR(-20020, 'El top debe estar entre 1 y 10');
END sp_ranking_contenidos;
/
-- Cursores CON parametros y 3 LOOP anidados: plan -> usuarios -> perfiles
CREATE OR REPLACE PROCEDURE sp_informe_cuentas (p_id_plan IN NUMBER DEFAULT NULL, p_resultado OUT SYS_REFCURSOR) AS
  CURSOR c_planes (p_filtro NUMBER) IS
    SELECT id_plan_suscripcion AS id_plan, nombre FROM PLAN_SUSCRIPCION
     WHERE p_filtro IS NULL OR id_plan_suscripcion = p_filtro ORDER BY id_plan_suscripcion;
  CURSOR c_usuarios (p_plan NUMBER) IS
    SELECT id_usuario, email FROM USUARIO WHERE PLAN_SUSCRIPCION_id_plan_suscripcion = p_plan ORDER BY id_usuario;
  CURSOR c_perfiles (p_usr NUMBER) IS
    SELECT pf.nombre_perfil, pf.es_infantil,
           (SELECT COUNT(*) FROM HISTORIAL_REPRODUCCION h WHERE h.PERFIL_id_perfil = pf.id_perfil) AS reprod
      FROM PERFIL pf WHERE pf.USUARIO_id_usuario = p_usr ORDER BY pf.id_perfil;
  v_tabla t_tabla_cuentas := t_tabla_cuentas();
  v_hay BOOLEAN;
BEGIN
  FOR r_pl IN c_planes(p_id_plan) LOOP                  -- loop 1
    FOR r_us IN c_usuarios(r_pl.id_plan) LOOP           -- loop 2 (parametro = plan del loop 1)
      v_hay := FALSE;
      FOR r_pf IN c_perfiles(r_us.id_usuario) LOOP      -- loop 3 (parametro = usuario del loop 2)
        v_hay := TRUE; v_tabla.EXTEND;
        v_tabla(v_tabla.COUNT) := t_obj_cuenta(r_pl.nombre, r_us.id_usuario, r_us.email, r_pf.nombre_perfil, r_pf.es_infantil, r_pf.reprod);
      END LOOP;
      IF NOT v_hay THEN                                  -- usuario sin perfiles
        v_tabla.EXTEND; v_tabla(v_tabla.COUNT) := t_obj_cuenta(r_pl.nombre, r_us.id_usuario, r_us.email, NULL, NULL, 0);
      END IF;
    END LOOP;
  END LOOP;
  OPEN p_resultado FOR SELECT nombre_plan, id_usuario, email, perfil, es_infantil, reproducciones FROM TABLE(v_tabla) ORDER BY nombre_plan, id_usuario;
END sp_informe_cuentas;
/
