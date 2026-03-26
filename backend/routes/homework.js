const express = require('express');
const router = express.Router();
const pool = require('../db-connection/pool');
const result = require('../utils/result');

// Helper function to check admin role
const isAdmin = (req) => {
    return req.headers.role === 'admin';
};

// Helper function to check student role
const isStudent = (req) => {
    return req.headers.role === 'student';
};

// Send success response
const sendResponse = (res, statusCode, message, data = null) => {
    res.status(statusCode).send({
        status: "success",
        message: message,
        data: data
    });
};

// Send error response
const sendError = (req, res, statusCode, message) => {
    res.status(statusCode).send({
        status: "error",
        error: message
    });
};

// ==================== ADMIN ROUTES ====================

// Admin: Create homework with reference URL
router.post('/create', (req, res) => {
    if (!isAdmin(req)) {
        return sendError(req, res, 403, 'Access denied. Admin only.');
    }
    
    const { course_id, title, description, due_date, max_marks, reference_url } = req.body;
    const admin_email = req.headers.email;
    
    if (!course_id || !title || !description || !due_date) {
        return sendError(req, res, 400, 'Missing required fields: course_id, title, description, due_date');
    }

    const query = `
        INSERT INTO Homework (course_id, title, description, due_date, max_marks, created_by, reference_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    pool.query(query, [
        course_id,
        title,
        description,
        due_date,
        max_marks || 100,
        admin_email,
        reference_url || null
    ], (error, insertResult) => {
        if (error) {
            console.error('Error creating homework:', error);
            return sendError(req, res, 500, 'Failed to create homework: ' + error.message);
        }

        // Get students enrolled in this course and create notifications
        const notifQuery = `
            SELECT DISTINCT s.email FROM Students s
            WHERE s.course_id = ?
        `;
        pool.query(notifQuery, [course_id], (error, students) => {
            if (error) {
                console.error('Error fetching students:', error);
                return sendResponse(res, 201, 'Homework created but failed to send notifications', { homework_id: insertResult.insertId });
            }

            if (students.length > 0) {
                const notifInsertQuery = `
                    INSERT INTO Notifications (email, title, message, type, related_id)
                    VALUES (?, ?, ?, ?, ?)
                `;
                const message = `New homework assigned: ${title}. Due date: ${due_date}`;
                
                students.forEach((student) => {
                    pool.query(notifInsertQuery, [
                        student.email,
                        'New Homework Assigned',
                        message,
                        'homework',
                        insertResult.insertId
                    ], (error) => {
                        if (error) console.error('Error creating notification:', error);
                    });
                });
            }

            sendResponse(res, 201, 'Homework created successfully', { homework_id: insertResult.insertId });
        });
    });
});

// Admin: Get all homework for a course
router.get('/course/:courseId', (req, res) => {
    const { courseId } = req.params;

    const query = `
        SELECT h.*, h.created_by as created_by_name
        FROM Homework h
        WHERE h.course_id = ?
        ORDER BY h.created_at DESC
    `;

    pool.query(query, [courseId], (error, homework) => {
        if (error) {
            console.error('Error fetching homework:', error);
            return sendError(req, res, 500, 'Failed to fetch homework');
        }
        sendResponse(res, 200, 'Homework retrieved successfully', homework);
    });
});

// Admin: Get all submissions for a homework
router.get('/submissions/:homeworkId', (req, res) => {
    if (!isAdmin(req)) {
        return sendError(req, res, 403, 'Access denied. Admin only.');
    }
    
    const { homeworkId } = req.params;

    const query = `
        SELECT hs.*, s.name as student_name, s.reg_no, s.mobile_no, c.course_name
        FROM HomeworkSubmissions hs
        JOIN Users u ON hs.email = u.email
        JOIN Students s ON hs.email = s.email AND hs.course_id = s.course_id
        JOIN Courses c ON hs.course_id = c.course_id
        WHERE hs.homework_id = ?
        ORDER BY hs.submitted_at DESC
    `;

    pool.query(query, [homeworkId], (error, submissions) => {
        if (error) {
            console.error('Error fetching submissions:', error);
            return sendError(req, res, 500, 'Failed to fetch submissions');
        }
        sendResponse(res, 200, 'Submissions retrieved successfully', submissions);
    });
});

// Admin: Grade a submission
router.put('/grade/:submissionId', (req, res) => {
    if (!isAdmin(req)) {
        return sendError(req, res, 403, 'Access denied. Admin only.');
    }
    
    const { submissionId } = req.params;
    const { marks_obtained, feedback } = req.body;

    const query = `
        UPDATE HomeworkSubmissions
        SET marks_obtained = ?, feedback = ?, status = 'graded'
        WHERE submission_id = ?
    `;

    pool.query(query, [marks_obtained, feedback, submissionId], (error) => {
        if (error) {
            console.error('Error grading submission:', error);
            return sendError(req, res, 500, 'Failed to grade submission');
        }

        const submissionQuery = 'SELECT email, homework_id FROM HomeworkSubmissions WHERE submission_id = ?';
        pool.query(submissionQuery, [submissionId], (error, submission) => {
            if (error || submission.length === 0) {
                return sendResponse(res, 200, 'Submission graded successfully');
            }

            const homeworkQuery = 'SELECT title FROM Homework WHERE homework_id = ?';
            pool.query(homeworkQuery, [submission[0].homework_id], (error, homework) => {
                if (error) {
                    return sendResponse(res, 200, 'Submission graded successfully');
                }

                const notifQuery = `INSERT INTO Notifications (email, title, message, type, related_id) VALUES (?, ?, ?, ?, ?)`;
                pool.query(notifQuery, [
                    submission[0].email, 
                    'Homework Graded', 
                    `Your homework "${homework[0].title}" has been graded.`, 
                    'grades', 
                    submissionId
                ], (error) => {
                    if (error) console.error('Error creating notification:', error);
                });

                sendResponse(res, 200, 'Submission graded successfully');
            });
        });
    });
});

// Admin: Get all notifications
router.get('/notifications', (req, res) => {
    if (!isAdmin(req)) {
        return sendError(req, res, 403, 'Access denied. Admin only.');
    }
    
    const query = `
        SELECT 'submission' as type, n.*, hs.homework_id
        FROM Notifications n
        JOIN HomeworkSubmissions hs ON n.related_id = hs.submission_id
        WHERE n.type = 'submission'
        UNION ALL
        SELECT * FROM Notifications WHERE type IN ('homework', 'general')
        ORDER BY created_at DESC
    `;

    pool.query(query, (error, notifications) => {
        if (error) {
            console.error('Error fetching notifications:', error);
            return sendError(req, res, 500, 'Failed to fetch notifications');
        }
        sendResponse(res, 200, 'Notifications retrieved successfully', notifications);
    });
});

// ==================== STUDENT ROUTES ====================

// Student: Get homework for their courses
router.get('/student/my-homework', (req, res) => {
    if (!isStudent(req)) {
        return sendError(req, res, 403, 'Access denied. Students only.');
    }
    
    const email = req.headers.email;

    const query = `
        SELECT h.*, c.course_name, hs.submission_id, hs.status as submission_status, 
               hs.submitted_at, hs.marks_obtained, hs.feedback
        FROM Homework h
        JOIN Courses c ON h.course_id = c.course_id
        JOIN Students s ON c.course_id = s.course_id
        LEFT JOIN HomeworkSubmissions hs ON h.homework_id = hs.homework_id AND hs.email = ?
        WHERE s.email = ?
        ORDER BY h.due_date ASC
    `;

    pool.query(query, [email, email], (error, homework) => {
        if (error) {
            console.error('Error fetching student homework:', error);
            return sendError(req, res, 500, 'Failed to fetch homework');
        }
        sendResponse(res, 200, 'Homework retrieved successfully', homework);
    });
});

// Student: Submit homework
router.post('/submit', (req, res) => {
    if (!isStudent(req)) {
        return sendError(req, res, 403, 'Access denied. Students only.');
    }
    
    const { homework_id, course_id, submission_text, submission_reference_url } = req.body;
    const email = req.headers.email;

    if (!homework_id || !course_id) {
        return sendError(req, res, 400, 'Missing required fields');
    }

    const checkQuery = 'SELECT * FROM HomeworkSubmissions WHERE homework_id = ? AND email = ?';
    pool.query(checkQuery, [homework_id, email], (error, existing) => {
        if (error) {
            console.error('Error checking existing submission:', error);
            return sendError(req, res, 500, 'Failed to submit homework');
        }

        if (existing.length > 0) {
            const updateQuery = `
                UPDATE HomeworkSubmissions
                SET submission_text = ?, submission_reference_url = ?, submitted_at = CURRENT_TIMESTAMP, status = 'submitted'
                WHERE homework_id = ? AND email = ?
            `;
            pool.query(updateQuery, [submission_text, submission_reference_url || null, homework_id, email], (error) => {
                if (error) {
                    console.error('Error updating submission:', error);
                    return sendError(req, res, 500, 'Failed to resubmit homework');
                }

                const homeworkQuery = 'SELECT * FROM Homework WHERE homework_id = ?';
                pool.query(homeworkQuery, [homework_id], (error, homework) => {
                    if (error) return sendResponse(res, 200, 'Homework resubmitted successfully');

                    const studentQuery = 'SELECT name FROM Students WHERE email = ?';
                    pool.query(studentQuery, [email], (error, student) => {
                        if (error || !student.length) return sendResponse(res, 200, 'Homework resubmitted successfully');

                        const adminNotifQuery = `INSERT INTO Notifications (email, title, message, type, related_id) SELECT email, ?, ?, ?, ? FROM AdminDetails LIMIT 1`;
                        pool.query(adminNotifQuery, [
                            'Homework Resubmitted', 
                            `${student[0].name} has resubmitted: ${homework[0].title}`, 
                            'submission', 
                            existing[0].submission_id
                        ], (error) => {
                            if (error) console.error('Error notifying admin:', error);
                        });

                        sendResponse(res, 200, 'Homework resubmitted successfully');
                    });
                });
            });
        } else {
            const insertQuery = `
                INSERT INTO HomeworkSubmissions (homework_id, email, course_id, submission_text, submission_reference_url)
                VALUES (?, ?, ?, ?, ?)
            `;

            pool.query(insertQuery, [homework_id, email, course_id, submission_text, submission_reference_url || null], (error, result) => {
                if (error) {
                    console.error('Error creating submission:', error);
                    return sendError(req, res, 500, 'Failed to submit homework');
                }

                const homeworkQuery = 'SELECT * FROM Homework WHERE homework_id = ?';
                pool.query(homeworkQuery, [homework_id], (error, homework) => {
                    if (error) return sendResponse(res, 201, 'Homework submitted successfully', { submission_id: result.insertId });

                    const studentQuery = 'SELECT name FROM Students WHERE email = ?';
                    pool.query(studentQuery, [email], (error, student) => {
                        if (error || !student.length) return sendResponse(res, 201, 'Homework submitted successfully', { submission_id: result.insertId });

                        const adminNotifQuery = `INSERT INTO Notifications (email, title, message, type, related_id) SELECT email, ?, ?, ?, ? FROM AdminDetails LIMIT 1`;
                        pool.query(adminNotifQuery, [
                            'Homework Submitted', 
                            `${student[0].name} has submitted: ${homework[0].title}`, 
                            'submission', 
                            result.insertId
                        ], (error) => {
                            if (error) console.error('Error notifying admin:', error);
                        });

                        sendResponse(res, 201, 'Homework submitted successfully', { submission_id: result.insertId });
                    });
                });
            });
        }
    });
});

// Student: Get my notifications
router.get('/student/notifications', (req, res) => {
    if (!isStudent(req)) {
        return sendError(req, res, 403, 'Access denied. Students only.');
    }
    
    const email = req.headers.email;

    const query = `
        SELECT * FROM Notifications
        WHERE email = ?
        ORDER BY created_at DESC
    `;

    pool.query(query, [email], (error, notifications) => {
        if (error) {
            console.error('Error fetching notifications:', error);
            return sendError(req, res, 500, 'Failed to fetch notifications');
        }
        sendResponse(res, 200, 'Notifications retrieved successfully', notifications);
    });
});

// Student: Mark notification as read
router.put('/notifications/:id/read', (req, res) => {
    const { id } = req.params;
    const email = req.headers.email;

    const query = 'UPDATE Notifications SET is_read = TRUE WHERE notification_id = ? AND email = ?';
    pool.query(query, [id, email], (error) => {
        if (error) {
            console.error('Error marking notification as read:', error);
            return sendError(req, res, 500, 'Failed to mark notification as read');
        }
        sendResponse(res, 200, 'Notification marked as read');
    });
});

module.exports = router;
