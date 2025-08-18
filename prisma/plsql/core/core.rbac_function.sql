DROP FUNCTION core.rbac(varchar,varchar,varchar,varchar);

CREATE OR REPLACE FUNCTION core.rbac_function(p_company_id character varying, 
p_role_id character varying, 
p_function_id character varying)
 RETURNS boolean
 LANGUAGE plpgsql
AS $function$
BEGIN
    -- Optimized query - hanya check existence tanpa select semua kolom
    RETURN EXISTS (
        SELECT 1 
        FROM core.tb_m_role_auth ra
        INNER JOIN core.tb_m_function_feature ff 
            ON ff.function_feature_id = ra.function_feature_id 
            AND ff.function_id = p_function_id
        WHERE ra.role_id = p_role_id
        AND ra.company_id = p_company_id
        LIMIT 1
    );
END $function$