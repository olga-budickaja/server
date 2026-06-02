-- Enable pg_trgm extension for GIN trigram indexes (supports ILIKE)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- product_translations: title, description
CREATE INDEX IF NOT EXISTS idx_product_translation_title_gin
    ON product_translations USING GIN (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_product_translation_description_gin
    ON product_translations USING GIN (description gin_trgm_ops);

-- ptomotion_translations (note: table name has typo in schema): title, description
CREATE INDEX IF NOT EXISTS idx_promotion_translation_title_gin
    ON ptomotion_translations USING GIN (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_promotion_translation_description_gin
    ON ptomotion_translations USING GIN (description gin_trgm_ops);

-- category_translations: title
CREATE INDEX IF NOT EXISTS idx_category_translation_title_gin
    ON category_translations USING GIN (title gin_trgm_ops);
