-- CreateIndex
CREATE INDEX "idx_function_active" ON "core"."tb_m_function"("function_active");

-- CreateIndex
CREATE INDEX "idx_function_parent" ON "core"."tb_m_function"("function_parent_id");

-- CreateIndex
CREATE INDEX "idx_function_feature_function" ON "core"."tb_m_function_feature"("function_id");

-- CreateIndex
CREATE INDEX "idx_function_feature_lookup" ON "core"."tb_m_function_feature"("function_feature_id", "function_id");

-- CreateIndex
CREATE INDEX "idx_rbac_composite" ON "core"."tb_m_role_auth"("role_id", "company_id", "function_feature_id");

-- CreateIndex
CREATE INDEX "idx_company_role" ON "core"."tb_m_role_auth"("company_id", "role_id");
