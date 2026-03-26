CREATE DATABASE IF NOT EXISTS Sunbeam_Online_portal_db;
USE Sunbeam_Online_portal_db;

CREATE TABLE IF NOT EXISTS Users (
    email VARCHAR(255) PRIMARY KEY,
    password VARCHAR(100) NOT NULL,
    role ENUM('admin', 'student') DEFAULT 'student'
);

CREATE TABLE IF NOT EXISTS Courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    fees DECIMAL(10,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    video_expire_days INT DEFAULT 15,
    course_image VARCHAR(500) DEFAULT NULL,
    CHECK (end_date > start_date)
);

CREATE TABLE IF NOT EXISTS Students (
    reg_no INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    course_id INT NOT NULL,
    mobile_no VARCHAR(15) NOT NULL,
    profile_pic BLOB,
    progress INT DEFAULT 0,
    
    UNIQUE KEY student_course (email, course_id),

    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Videos (
    video_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    youtube_url VARCHAR(600) NOT NULL,
    added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE
);

-- Admin Details table
CREATE TABLE IF NOT EXISTS AdminDetails (
    email VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    profile_pic VARCHAR(500) DEFAULT NULL,
    mobile_no VARCHAR(15),
    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE
);



-- Insert sample admin user and details
INSERT INTO Users (email, password, role) VALUES 
('admin@gmail.com', 'admin123', 'admin')
ON DUPLICATE KEY UPDATE password = VALUES(password);

INSERT INTO AdminDetails (email, name, profile_pic, mobile_no) VALUES 
('admin@gmail.com', 'Sunbeam Admin', NULL, '+91-9876543210')
ON DUPLICATE KEY UPDATE name = VALUES(name);

CREATE TABLE IF NOT EXISTS VideoProgress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    course_id INT NOT NULL,
    video_id INT NOT NULL,
    watched BOOLEAN DEFAULT FALSE,
    watched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY progress_entry (email, course_id, video_id),
    
    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Certificates (
    certificate_id INT AUTO_INCREMENT PRIMARY KEY,
    certificate_number VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) NOT NULL,
    course_id INT NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    course_name VARCHAR(255) NOT NULL,
    completion_date DATE NOT NULL,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE
);

-- Homework/Assignment Tables
CREATE TABLE IF NOT EXISTS Homework (
    homework_id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    reference_url LONGTEXT DEFAULT NULL,
    due_date DATE NOT NULL,
    max_marks INT DEFAULT 100,
    created_by VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES Users(email) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS HomeworkSubmissions (
    submission_id INT AUTO_INCREMENT PRIMARY KEY,
    homework_id INT NOT NULL,
    email VARCHAR(255) NOT NULL,
    course_id INT NOT NULL,
    submission_file VARCHAR(500) DEFAULT NULL,
    submission_text TEXT,
    submission_reference_url LONGTEXT DEFAULT NULL,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'submitted', 'graded') DEFAULT 'submitted',
    marks_obtained INT DEFAULT NULL,
    feedback TEXT DEFAULT NULL,
    
    FOREIGN KEY (homework_id) REFERENCES Homework(homework_id) ON DELETE CASCADE,
    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
    UNIQUE KEY unique_submission (homework_id, email)
);

CREATE TABLE IF NOT EXISTS Notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('homework', 'submission', 'grades', 'general') DEFAULT 'general',
    is_read BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    related_id INT DEFAULT NULL,
    
    FOREIGN KEY (email) REFERENCES Users(email) ON DELETE CASCADE
);

SHOW TABLES;

DESC Users;
DESC Courses;
DESC Students;
DESC Videos;
DESC VideoProgress;
DESC Certificates;
