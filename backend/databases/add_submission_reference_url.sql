-- Migration script to add submission_reference_url column to HomeworkSubmissions table
-- Run this if you already have an existing database

USE Sunbeam_Online_portal_db;

-- Add the submission_reference_url column
-- Note: If the column already exists, this will throw an error (which is safe to ignore)
ALTER TABLE HomeworkSubmissions 
ADD COLUMN submission_reference_url LONGTEXT DEFAULT NULL 
AFTER submission_text;

-- Verify the change
DESC HomeworkSubmissions;
