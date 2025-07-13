-- Stored procedures for ERP application

-- Function to handle user login by email or username
CREATE OR REPLACE FUNCTION company.sp_login_user(p_identifier text)
RETURNS TABLE (
    id text,
    username text, 
    password text,
    role text,
    email text,
    refreshToken text
) 
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.user_id::text as id,
        u.email::text as username,
        u.password_hash::text as password,
        u.role_cd::text as role,
        u.email::text as email,
        NULL::text as refreshToken
    FROM company.tb_m_user u
    WHERE u.email = p_identifier 
       AND u.is_deleted = false;
END;
$$;

-- Function to register a new company with admin user
CREATE OR REPLACE FUNCTION company.sp_register_company(
    p_company_nm text,
    p_company_email text,
    p_company_phone text,
    p_domain_url text,
    p_logo_url text,
    p_admin_full_nm text,
    p_admin_email text,
    p_admin_passwd_hash text,
    p_admin_phone text DEFAULT NULL,
    p_trial_days integer DEFAULT 30
)
RETURNS TABLE (
    company_id text,
    user_id text
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_company_id text;
    v_user_id text;
    v_plan_cd text;
    v_trial_start_dt timestamp;
    v_trial_end_dt timestamp;
BEGIN
    -- Generate unique IDs
    v_company_id := 'comp_' || extract(epoch from now())::bigint || '_' || floor(random() * 1000)::text;
    v_user_id := 'user_' || extract(epoch from now())::bigint || '_' || floor(random() * 1000)::text;
    
    -- Get default trial plan (or create one if not exists)
    SELECT plan_cd INTO v_plan_cd 
    FROM company.tb_m_plan 
    WHERE is_trial = true AND is_active = true 
    LIMIT 1;
    
    -- If no trial plan exists, create a default one
    IF v_plan_cd IS NULL THEN
        v_plan_cd := 'trial_plan';
        INSERT INTO company.tb_m_plan (
            plan_cd, plan_nm, description, user_limit, storage_limit, 
            price, is_trial, is_active, created_dt, created_by
        ) VALUES (
            v_plan_cd, 'Trial Plan', 'Default trial plan', 5, 1000, 
            0, true, true, CURRENT_TIMESTAMP, 'system'
        ) ON CONFLICT (plan_cd) DO NOTHING;
    END IF;
    
    -- Calculate trial dates
    v_trial_start_dt := CURRENT_TIMESTAMP;
    v_trial_end_dt := CURRENT_TIMESTAMP + (p_trial_days || ' days')::interval;
    
    -- Insert company
    INSERT INTO company.tb_m_company (
        company_id, company_nm, company_email, company_phone, domain_url,
        logo_url, plan_cd, trial_start_dt, trial_end_dt, subscription_sts,
        created_dt, created_by
    ) VALUES (
        v_company_id, p_company_nm, p_company_email, p_company_phone, p_domain_url,
        p_logo_url, v_plan_cd, v_trial_start_dt, v_trial_end_dt, 'trial',
        CURRENT_TIMESTAMP, 'system'
    );
    
    -- Insert admin user
    INSERT INTO company.tb_m_user (
        user_id, company_id, email, password_hash, full_name, phone,
        role_cd, is_verified, created_dt, created_by
    ) VALUES (
        v_user_id, v_company_id, p_admin_email, p_admin_passwd_hash, p_admin_full_nm, p_admin_phone,
        'admin', false, CURRENT_TIMESTAMP, 'system'
    );
    
    -- Insert onboarding progress records
    INSERT INTO company.tb_t_onboarding_progress (
        progress_id, company_id, step_cd, is_completed
    ) VALUES 
        ('prog_' || v_company_id || '_setup_branch', v_company_id, 'setup_branch', false),
        ('prog_' || v_company_id || '_setup_division', v_company_id, 'setup_division', false),
        ('prog_' || v_company_id || '_setup_user', v_company_id, 'setup_user', false);
    
    -- Return the created IDs
    RETURN QUERY SELECT v_company_id, v_user_id;
END;
$$;
