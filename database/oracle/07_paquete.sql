-- Paquete original (pkg_gestion_streaming) + 2 miembros nuevos para la app. Lo anterior no cambia.
CREATE OR REPLACE PACKAGE pkg_gestion_streaming AS
  g_total_auditorias NUMBER := 0;
  PROCEDURE sp_auditar_perfiles (p_id_usuario IN NUMBER);                       -- original (imprime)
  PROCEDURE sp_auditar_perfiles (p_id_usuario IN NUMBER, p_total OUT NUMBER,
                                 p_limite OUT NUMBER, p_cumple OUT VARCHAR2);   -- NUEVO: sobrecarga para la app
  FUNCTION fn_perfil_apto (p_id_perfil IN NUMBER, p_id_contenido IN NUMBER) RETURN VARCHAR2;
  FUNCTION fn_perfiles_disponibles (p_id_usuario IN NUMBER) RETURN NUMBER;      -- NUEVO
END pkg_gestion_streaming;
/
CREATE OR REPLACE PACKAGE BODY pkg_gestion_streaming AS
  -- PRIVADA: no esta en el spec, solo se usa dentro del body
  FUNCTION fn_limite_plan (p_id_plan IN NUMBER) RETURN NUMBER AS
    v_nombre PLAN_SUSCRIPCION.nombre%TYPE; v_limite NUMBER := 1;
  BEGIN
    SELECT nombre INTO v_nombre FROM PLAN_SUSCRIPCION WHERE id_plan_suscripcion = p_id_plan;
    IF v_nombre = 'Básico con Anuncios' THEN v_limite := 1;
    ELSIF v_nombre = 'Básico' THEN v_limite := 2;
    ELSIF v_nombre = 'Estándar' THEN v_limite := 4;
    ELSIF v_nombre = 'Premium' THEN v_limite := 5;
    END IF;
    RETURN v_limite;
  EXCEPTION WHEN NO_DATA_FOUND THEN RAISE_APPLICATION_ERROR(-20004, 'El plan de suscripcion no existe');
  END fn_limite_plan;

  FUNCTION fn_perfil_apto (p_id_perfil IN NUMBER, p_id_contenido IN NUMBER) RETURN VARCHAR2 AS
    v_es_infantil PERFIL.es_infantil%TYPE; v_clasif CLASIF_EDAD.nombre%TYPE; v_apto VARCHAR2(1) := 'S';
  BEGIN
    SELECT es_infantil INTO v_es_infantil FROM PERFIL WHERE id_perfil = p_id_perfil;
    SELECT ce.nombre INTO v_clasif FROM CONTENIDO c JOIN CLASIF_EDAD ce ON ce.id_clasif_edad = c.CLASIF_EDAD_id_clasif_edad
     WHERE c.id_contenido = p_id_contenido;
    IF v_es_infantil = '1' AND v_clasif <> 'L' AND v_clasif <> '7+' THEN v_apto := 'N'; END IF;
    RETURN v_apto;
  EXCEPTION WHEN NO_DATA_FOUND THEN RAISE_APPLICATION_ERROR(-20005, 'El perfil o el contenido no existe');
  END fn_perfil_apto;

  PROCEDURE sp_auditar_perfiles (p_id_usuario IN NUMBER, p_total OUT NUMBER, p_limite OUT NUMBER, p_cumple OUT VARCHAR2) AS
    v_id_plan USUARIO.PLAN_SUSCRIPCION_id_plan_suscripcion%TYPE;
  BEGIN
    SELECT PLAN_SUSCRIPCION_id_plan_suscripcion INTO v_id_plan FROM USUARIO WHERE id_usuario = p_id_usuario;
    SELECT COUNT(*) INTO p_total FROM PERFIL WHERE USUARIO_id_usuario = p_id_usuario;
    p_limite := fn_limite_plan(v_id_plan);
    p_cumple := CASE WHEN p_total > p_limite THEN 'N' ELSE 'S' END;
    g_total_auditorias := g_total_auditorias + 1;
  END sp_auditar_perfiles;

  PROCEDURE sp_auditar_perfiles (p_id_usuario IN NUMBER) AS
    v_total NUMBER; v_limite NUMBER; v_cumple VARCHAR2(1);
  BEGIN
    sp_auditar_perfiles(p_id_usuario, v_total, v_limite, v_cumple);
    IF v_cumple = 'N' THEN DBMS_OUTPUT.PUT_LINE('ALERTA: el usuario ' || p_id_usuario || ' tiene ' || v_total || ' perfiles y su plan permite ' || v_limite);
    ELSE DBMS_OUTPUT.PUT_LINE('El usuario ' || p_id_usuario || ' cumple su plan (' || v_total || ' de ' || v_limite || ' perfiles)'); END IF;
  EXCEPTION WHEN NO_DATA_FOUND THEN DBMS_OUTPUT.PUT_LINE('El usuario ' || p_id_usuario || ' no existe');
  END sp_auditar_perfiles;

  FUNCTION fn_perfiles_disponibles (p_id_usuario IN NUMBER) RETURN NUMBER AS
    v_total NUMBER; v_limite NUMBER; v_cumple VARCHAR2(1);
  BEGIN
    sp_auditar_perfiles(p_id_usuario, v_total, v_limite, v_cumple);
    RETURN GREATEST(v_limite - v_total, 0);
  END fn_perfiles_disponibles;
END pkg_gestion_streaming;
/
