


const express = require("express");
const pool = require("../db-connection/pool");
const result = require("../utils/result");

const router = express.Router();



router.get("/all-active-courses", (req, res) => {
  const sql = `
    SELECT 
      course_id,
      course_name,
      description,
      fees,
      start_date,
      end_date
    FROM Courses
    ORDER BY start_date ASC
  `;

  pool.query(sql, (error, data) => {
    if (error) {
      console.error("Database Error:", error);
    }
    res.send(result.createResult(error, data));
  });
});

router.get("/all-courses", (req, res) => {

  if (req.headers.role !== "admin") {
    return res.send(result.createResult("Access denied: Admin only"));
  }

  const sql = `
    SELECT
      course_id,
      course_name,
      description,
      fees,
      start_date,
      end_date,
      video_expire_days
    FROM Courses
    ORDER BY start_date DESC
  `;

  pool.query(sql, (error, data) => {
    res.send(result.createResult(error, data));
  });
});;

router.get("/:courseId", (req, res) => {
  const courseId = req.params.courseId;
  const sql = `
    SELECT 
      course_id,
      course_name,
      description,
      fees,
      start_date,
      end_date
    FROM Courses
    WHERE course_id = ?
  `;

  pool.query(sql, [courseId], (error, data) => {
    if (error) {
      return res.send(result.createResult(error));
    }
    if (data.length === 0) {
      return res.send(result.createResult("Course not found"));
    }
    res.send(result.createResult(null, data));
  });
});




router.post("/add", (req, res) => {


  if (req.headers.role !== "admin") {
    return res.send(result.createResult("Access denied: Admin only"));
  }

  const {
    course_name,
    description,
    fees,
    start_date,
    end_date,
    video_expire_days
  } = req.body;

 
  if (!course_name || !description || !fees || !start_date || !end_date) {
    return res.send(
      result.createResult("All required fields must be provided")
    );
  }

 
  const insertSql = `
      INSERT INTO Courses
      (course_name, description, fees, start_date, end_date, video_expire_days)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

  pool.query(
    insertSql,
    [
      course_name,
      description,
      fees,
      start_date,
      end_date,
      video_expire_days || 15
    ],

    
    (error) => {
      if (error) {
        return res.send(result.createResult(error));
      }

      res.send(
        result.createResult(null, {
          message: "Course added successfully",
          course_name
        })
      );
    }
  );
});

router.put("/update/:course_id", (req, res) => {

    
    if (req.headers.role !== "admin") {
        return res.send(result.createResult("Access denied: Admin only"));
    }

    const {
        course_name,
        description,
        fees,
        start_date,
        end_date,
        video_expire_days
    } = req.body;

 
    if (!course_name || !description || !fees || !start_date || !end_date) {
        return res.send(
            result.createResult("All course fields are required")
        );
    }

    const sql = `
    UPDATE Courses
    SET
      course_name = ?,
      description = ?,
      fees = ?,
      start_date = ?,
      end_date = ?,
      video_expire_days = ?
    WHERE course_id = ?
  `;

    pool.query(
        sql,
        [
            course_name,
            description,
            fees,
            start_date,
            end_date,
            video_expire_days || 15,
            req.params.course_id
        ],
        (error, data) => {
            if (error) {
                return res.send(result.createResult(error));
            }

            if (data.affectedRows === 0) {
                return res.send(
                    result.createResult("Course not found")
                );
            }

            res.send(
                result.createResult(null, "Course updated successfully")
            );
        }
    );
});

router.delete("/delete/:course_id", (req, res) => {
  if (req.headers.role !== "admin") {
    return res.send(result.createResult("Access denied"));
  }

  const sql = "DELETE FROM courses WHERE course_id = ?";

  pool.query(sql, [req.params.course_id], (error, data) => {
    res.send(result.createResult(error, data));
  });
});

router.put("/update-image/:course_id", (req, res) => {
  if (req.headers.role !== "admin") {
    return res.send(result.createResult("Access denied: Admin only"));
  }

  const { course_image } = req.body;
  const course_id = req.params.course_id;

  if (!course_image) {
    return res.send(result.createResult("Course image URL is required"));
  }

  const sql = `
    UPDATE Courses
    SET course_image = ?
    WHERE course_id = ?
  `;

  pool.query(sql, [course_image, course_id], (error, data) => {
    if (error) {
      return res.send(result.createResult(error));
    }

    if (data.affectedRows === 0) {
      return res.send(result.createResult("Course not found"));
    }

    res.send(result.createResult(null, { message: "Course image updated successfully" }));
  });
});

module.exports = router;
