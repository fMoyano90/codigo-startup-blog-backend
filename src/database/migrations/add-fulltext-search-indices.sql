-- Migration: Add Full-Text Search Indices for Posts
-- Description: Creates GIN indices for PostgreSQL full-text search on posts table
-- Language: Spanish (for stemming and stop words)
-- Usage: Run this in your PostgreSQL database for optimal search performance

-- Create a tsvector column for full-text search (optional but recommended for performance)
-- ALTER TABLE posts ADD COLUMN search_vector tsvector;

-- Create GIN index for full-text search on title, content, and excerpt
-- This index will significantly improve search performance
CREATE INDEX IF NOT EXISTS idx_posts_fulltext_search 
ON posts 
USING gin(to_tsvector('spanish', 
  COALESCE(title, '') || ' ' || 
  COALESCE(content, '') || ' ' || 
  COALESCE(excerpt, '')
));

-- Optional: Create separate indices for individual fields if needed
CREATE INDEX IF NOT EXISTS idx_posts_title_search 
ON posts 
USING gin(to_tsvector('spanish', title));

CREATE INDEX IF NOT EXISTS idx_posts_content_search 
ON posts 
USING gin(to_tsvector('spanish', content));

-- Create indices for filter columns to improve query performance
CREATE INDEX IF NOT EXISTS idx_posts_category_id 
ON posts(category_id);

CREATE INDEX IF NOT EXISTS idx_posts_published 
ON posts(is_published);

CREATE INDEX IF NOT EXISTS idx_posts_created_at 
ON posts(created_at DESC);

-- Optional: Create a trigger to automatically update search_vector column
-- Uncomment if you added the search_vector column above
/*
CREATE OR REPLACE FUNCTION posts_search_vector_update() 
RETURNS trigger AS $$
BEGIN
  NEW.search_vector := to_tsvector('spanish', 
    COALESCE(NEW.title, '') || ' ' || 
    COALESCE(NEW.content, '') || ' ' || 
    COALESCE(NEW.excerpt, '')
  );
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER posts_search_vector_trigger 
BEFORE INSERT OR UPDATE ON posts
FOR EACH ROW 
EXECUTE FUNCTION posts_search_vector_update();
*/

-- Verify indices were created
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'posts'
ORDER BY indexname;
