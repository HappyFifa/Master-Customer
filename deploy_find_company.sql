-- Deploy stored procedure sp_find_company_by_email
CREATE OR REPLACE FUNCTION company.sp_find_company_by_email(p_company_email text)
RETURNS TABLE (
    id text,
    company_nm text,
    company_email text,
    company_phone text,
    domain_url text,
    logo_url text,
    admin_full_nm text,
    admin_email text,
    admin_passwd_hash text,
    admin_phone text,
    trial_days integer
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.company_id::text as id,
        c.company_nm::text,
        c.company_email::text,
        c.company_phone::text,
        c.domain_url::text,
        c.logo_url::text,
        u.full_name::text as admin_full_nm,
        u.email::text as admin_email,
        u.password_hash::text as admin_passwd_hash,
        u.phone::text as admin_phone,
        EXTRACT(DAY FROM (c.trial_end_dt - c.trial_start_dt))::integer as trial_days
    FROM company.tb_m_company c
    INNER JOIN company.tb_m_user u ON c.company_id = u.company_id
    WHERE c.company_email = p_company_email 
      AND c.is_deleted = false
      AND u.role_cd = 'admin'::public."RoleCd"
      AND u.is_deleted = false;
END;
$$;
