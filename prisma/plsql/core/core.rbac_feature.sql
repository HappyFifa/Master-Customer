DROP FUNCTION IF EXISTS core.rbac_feature(varchar,varchar,varchar);

CREATE OR REPLACE FUNCTION core.rbac_feature(p_company_id character varying, p_role_id character varying, p_function_id character varying)
 RETURNS JSONB
AS $function$
DECLARE
    v_result JSONB;
BEGIN
    -- Ambil data role auth beserta detail function feature dalam format JSON
    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'role_id', ra.role_id,
                'company_id', ra.company_id,
                'function_feature_id', ra.function_feature_id,
                -- 'created_dt', ra.created_dt,
                -- 'created_by', ra.created_by,
                'function_feature', jsonb_build_object(
                    -- 'function_feature_id', ff.function_feature_id,
                    -- 'function_id', ff.function_id,
                    'feature_nm', ff.feature_nm,
                    -- 'feature_element_id', ff.feature_element_id,
                    'feature_element_nm', ff.feature_element_nm,
                    'feature_element_type', ff.feature_element_type,
                    'feature_element_icon', ff.feature_element_icon,
                    'feature_element_action', ff.feature_element_action
                )
                -- ,
                -- 'function', jsonb_build_object(
                --     'function_id', f.function_id,
                --     'function_parent_id', f.function_parent_id,
                --     'function_nm', f.function_nm,
                --     'function_slug', f.function_slug,
                --     'function_active', f.function_active,
                --     'function_order', f.function_order,
                --     'function_icon', f.function_icon,
                --     'function_visible', f.function_visible
                -- )
            )
        ),
        '[]'::jsonb
    ) INTO v_result
    FROM core.tb_m_role_auth ra
    INNER JOIN core.tb_m_function_feature ff ON ra.function_feature_id = ff.function_feature_id
    INNER JOIN core.tb_m_function f ON ff.function_id = f.function_id
    WHERE ra.role_id = p_role_id
    AND ra.company_id = p_company_id
    AND (f.function_id = p_function_id);

    RETURN v_result;
END $function$
LANGUAGE plpgsql;
