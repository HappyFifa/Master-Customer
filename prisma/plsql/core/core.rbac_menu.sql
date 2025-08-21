DROP FUNCTION core.get_function_tree_optimized()

CREATE OR REPLACE FUNCTION core.rbac_menu()
RETURNS JSONB AS $$
WITH RECURSIVE function_tree AS (
  -- Anggota jangkar: Pilih semua node yang merupakan root sejati (parent adalah NULL),
  -- atau yang parent_id-nya tidak ada di tabel core.tb_m_function (node yatim piatu),
  -- atau yang mereferensi dirinya sendiri (function_id = function_parent_id)
  SELECT
    f.function_id,
    f.function_parent_id,
    f.function_nm,
    f.function_slug,
    f.function_order,
    1 as level
  FROM core.tb_m_function f
  LEFT JOIN core.tb_m_function p ON f.function_parent_id = p.function_id
  WHERE f.function_parent_id IS NULL
     OR p.function_id IS NULL -- Parent does not exist
     OR f.function_id = f.function_parent_id -- Self-referencing loop

  UNION ALL

  -- Anggota rekursif: Pilih anak-anak dari node yang sudah ada di function_tree
  SELECT
    f.function_id,
    f.function_parent_id,
    f.function_nm,
    f.function_slug,
    f.function_order,
    ft.level + 1
  FROM core.tb_m_function f
  JOIN function_tree ft ON ft.function_id = f.function_parent_id
  WHERE f.function_id != f.function_parent_id -- Mencegah loop referensi diri agar tidak melanjutkan rekursi
),
-- Pra-agregasi anak-anak ke dalam array JSON per parent
children_agg AS (
  SELECT
    function_parent_id,
    jsonb_agg(
      jsonb_build_object(
        'function_id', function_id,
        'function_nm', function_nm,
        'function_order', function_order,
        'function_slug', function_slug
      )
      ORDER BY function_order -- Urutkan anak-anak berdasarkan function_order
    ) AS children
  FROM function_tree
  WHERE function_parent_id IS NOT NULL
  GROUP BY function_parent_id
)
SELECT jsonb_agg(
  jsonb_build_object(
    'function_id', ft.function_id,
    'function_nm', ft.function_nm,
    'function_order', ft.function_order,
    'function_slug', ft.function_slug,
    'children', COALESCE(ca.children, '[]'::jsonb)
  )
  ORDER BY ft.function_order -- Urutkan root berdasarkan function_order
)
FROM function_tree ft
LEFT JOIN children_agg ca ON ft.function_id = ca.function_parent_id
WHERE ft.function_parent_id IS NULL -- Root sejati
   OR NOT EXISTS (SELECT 1 FROM function_tree parent_ft WHERE parent_ft.function_id = ft.function_parent_id); -- Atau node yatim piatu (parent tidak ditemukan dalam pohon yang dibangun)
$$ LANGUAGE sql STABLE;