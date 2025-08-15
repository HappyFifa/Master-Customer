CREATE OR REPLACE FUNCTION core.rbac(p_company_id character varying, p_role_id character varying, function_id character varying, feature_id character varying DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
AS $function$
DECLARE
    v_role_id VARCHAR(100) := p_role_id;
    v_company_id VARCHAR(100) := p_company_id;
    v_function_id VARCHAR(100) := function_id;
    v_feature_id VARCHAR(100) := feature_id;
    v_is_allowed BOOLEAN := false;
BEGIN
    -- Cek apakah role memiliki akses ke function_id
    IF EXISTS (
        SELECT 1 FROM core.tb_m_role_auth
        WHERE role_id = v_role_id
        AND company_id = v_company_id
        AND function_feature_id = v_feature_id
    ) THEN
        v_is_allowed := true;
    END IF;

    RETURN v_is_allowed;
END $function$
