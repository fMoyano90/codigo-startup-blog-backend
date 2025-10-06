-- Migration: Add Indices for Post Filters
-- Description: Creates indices for optimizing filter queries by category, author, and date
-- Usage: Run this in your PostgreSQL database for optimal filter performance

-- Index for category filter
CREATE INDEX IF NOT EXISTS idx_posts_category_filter 
ON posts(category_id, created_at DESC);

-- Index for author filter
CREATE INDEX IF NOT EXISTS idx_posts_author_filter 
ON posts(author_id, created_at DESC);

-- Index for publication status filter
CREATE INDEX IF NOT EXISTS idx_posts_published_filter 
ON posts(is_published, created_at DESC);

-- Composite index for common filter combinations
CREATE INDEX IF NOT EXISTS idx_posts_category_published 
ON posts(category_id, is_published, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_posts_author_published 
ON posts(author_id, is_published, created_at DESC);

-- Index for date range queries on createdAt
CREATE INDEX IF NOT EXISTS idx_posts_created_at_range 
ON posts(created_at DESC);

-- Index for date range queries on publishedAt (for published posts)
CREATE INDEX IF NOT EXISTS idx_posts_published_at_range 
ON posts(published_at DESC) 
WHERE published_at IS NOT NULL;

-- Verify indices were created
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'posts' 
  AND indexname LIKE 'idx_posts_%filter%' 
  OR indexname LIKE 'idx_posts_%range%'
ORDER BY indexname;

-- Show index usage statistics (run after some queries)
-- SELECT 
--   schemaname,
--   tablename,
--   indexname,
--   idx_scan as index_scans,
--   idx_tup_read as tuples_read,
--   idx_tup_fetch as tuples_fetched
-- FROM pg_stat_user_indexes 
-- WHERE tablename = 'posts'
-- ORDER BY idx_scan DESC;
