-- One-time: align sort_order with Prisma Studio default row order (id ascending)
WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id ASC)::int AS rn
  FROM categories
)
UPDATE categories AS c
SET sort_order = ranked.rn
FROM ranked
WHERE c.id = ranked.id;
