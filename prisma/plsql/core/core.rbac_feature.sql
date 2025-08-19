DROP FUNCTION IF EXISTS core.rbac_feature(varchar,varchar,varchar);

-- Versi yang lebih optimal:
CREATE OR REPLACE FUNCTION core.rbac_feature(
    p_company_id character varying, 
    p_role_id character varying, 
    p_function_id character varying
)
RETURNS JSONB
LANGUAGE sql STABLE
AS $function$
    SELECT ra.features
    FROM core.tb_m_role_auth ra
    WHERE ra.role_id = p_role_id
      AND ra.company_id = p_company_id
      AND ra.function_id = p_function_id;
$function$;