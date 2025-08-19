-- Function to handle user login by email or username
DROP FUNCTION company.sp_login_user(text);

CREATE OR REPLACE FUNCTION company.sp_login_user(p_identifier text)
RETURNS TABLE (
    id text,
    username text, 
    password text,
    role text,
    email text,
    refreshToken text,
    company_id text
) 
LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT 
        u.user_id::text as id,
        COALESCE(u.username, u.email)::text as username,
        u.password_hash::text as password,
        u.role_cd::text as role,
        u.email::text as email,
        NULL::text as refreshToken,
        u.company_id::text as company_id
    FROM company.tb_m_user u
    WHERE (u.email = p_identifier OR u.username = p_identifier)
       AND u.is_deleted = false;
END;
$function$
;