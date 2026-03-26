
const express = require("express");
const router = express.Router();

const pool = require("../db-connection/pool");
const result = require("../utils/result");


router.post("/add", (req, res) => {


  if (req.headers.role !== "admin") {
    return res.send(
      result.createResult("Access denied: Admins only")
    );
  }

  const { course_id, title, youtube_url, description } = req.body;


  if (!course_id || !title || !youtube_url || !description) {
    return res.send(
      result.createResult(
        "course_id, title, youtube_url and description are required"
      )
    );
  }


  const checkCourseSql =
    "SELECT course_id FROM courses WHERE course_id = ?";

  pool.query(checkCourseSql, [course_id], (err, courseData) => {
    if (err) {
      return res.send(result.createResult(err));
    }

    if (courseData.length === 0) {
      return res.send(
        result.createResult("Invalid course_id")
      );
    }


    const insertVideoSql = `
      INSERT INTO videos (course_id, title, youtube_url, description)
      VALUES (?, ?, ?, ?)
    `;

    pool.query(
      insertVideoSql,
      [course_id, title, youtube_url, description],
      (err2, data) => {
        if (err2) {
          return res.send(result.createResult(err2));
        }

        res.send(
          result.createResult(null, {
            message: "Video added successfully",
            videoId: data.insertId
          })
        );
      }
    );
  });
});


router.get("/all-videos/:course_id", (req, res) => {
  if (req.headers.role !== "admin") {
    return res.send(result.createResult("Access denied"));
  }

  let { course_id } = req.params;

  let sql = `
    SELECT video_id, course_id, title, youtube_url, description, added_at
    FROM Videos
  `;
  const params = [];

  if (course_id && course_id !== "0") {
    sql += " WHERE course_id = ?";
    params.push(course_id);
  }

  pool.query(sql, params, (err, data) => {
    if (err) return res.send(result.createResult(err));
    res.send(result.createResult(null, data));
  });
});


router.put("/update/:video_id", (req, res) => {

  if (req.headers.role !== "admin") {
    return res.send(
      result.createResult("Access denied: Admins only")
    );
  }

  const { video_id } = req.params;
  const { title, youtube_url, description } = req.body;

 
  if (!video_id) {
    return res.send(
      result.createResult("video_id is required")
    );
  }

  if (!title || !youtube_url || !description) {
    return res.send(
      result.createResult("title, youtube_url and description are required")
    );
  }

  const sql = `
    UPDATE videos
    SET title = ?, youtube_url = ?, description = ?
    WHERE video_id = ?
  `;

  pool.query(
    sql,
    [title, youtube_url, description, video_id],
    (err, data) => {
      if (err) {
        return res.send(result.createResult(err));
      }

      if (data.affectedRows === 0) {
        return res.send(
          result.createResult("Video not found")
        );
      }

      res.send(
        result.createResult(null, {
          message: "Video updated successfully"
        })
      );
    }
  );
});

router.delete("/delete/:video_id", (req, res) => {

  if (req.headers.role !== "admin") {
    return res.send(
      result.createResult("Access denied: Admins only")
    );
  }

  const { video_id } = req.params;

  const sql = `
    DELETE FROM Videos
    WHERE video_id = ?
  `;

  pool.query(sql, [video_id], (err, data) => {
    if (err) return res.send(result.createResult(err));

    if (data.affectedRows === 0) {
      return res.send(
        result.createResult("Video not found")
      );
    }

    res.send(
      result.createResult(null, {
        message: "Video deleted successfully"
      })
    );
  });
});

module.exports = router;