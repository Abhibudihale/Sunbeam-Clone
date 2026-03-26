import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Modal,
  Table,
  Badge,
  Spinner,
  Alert,
} from "react-bootstrap";
import axios from "axios";
import { useSession } from "../../Context/SessionContext";

const ManageHomework = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [homeworkList, setHomeworkList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [homeworkForm, setHomeworkForm] = useState({
    course_id: "",
    title: "",
    description: "",
    due_date: "",
    max_marks: 100,
    reference_url: "",
  });

  const { user } = useSession();
  const token = sessionStorage.getItem("token");

  // Fetch courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get("http://localhost:3000/course/all-courses", {
          headers: { token, role: "admin" },
        });
        if (response.data.status === "success") {
          setCourses(response.data.data);
        }
      } catch (err) {
        setError("Failed to fetch courses");
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
    fetchNotifications();
  }, [token]);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const response = await axios.get("http://localhost:3000/homework/notifications", {
        headers: { token, role: "admin" },
      });
      if (response.data.status === "success") {
        setNotifications(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications");
    }
  };

  // Fetch homework for selected course
  const fetchHomework = async (courseId) => {
    try {
      const response = await axios.get(`http://localhost:3000/homework/course/${courseId}`, {
        headers: { token, role: "admin" },
      });
      if (response.data.status === "success") {
        setHomeworkList(response.data.data);
      }
    } catch (err) {
      setError("Failed to fetch homework");
    }
  };

  // Fetch submissions for homework
  const fetchSubmissions = async (homeworkId) => {
    try {
      const response = await axios.get(`http://localhost:3000/homework/submissions/${homeworkId}`, {
        headers: { token, role: "admin" },
      });
      if (response.data.status === "success") {
        setSubmissions(response.data.data);
      }
    } catch (err) {
      setError("Failed to fetch submissions");
    }
  };

  const handleCourseChange = (e) => {
    const courseId = e.target.value;
    setSelectedCourse(courseId);
    if (courseId) {
      fetchHomework(courseId);
    } else {
      setHomeworkList([]);
    }
  };

  const handleOpenModal = () => {
    if (!selectedCourse) {
      setError("Please select a course first");
      return;
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setHomeworkForm({
      course_id: "",
      title: "",
      description: "",
      due_date: "",
      max_marks: 100,
      reference_url: "",
    });
  };

  const handleCreateHomework = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await axios.post(
        "http://localhost:3000/homework/create",
        {
          course_id: homeworkForm.course_id,
          title: homeworkForm.title,
          description: homeworkForm.description,
          due_date: homeworkForm.due_date,
          max_marks: homeworkForm.max_marks,
          reference_url: homeworkForm.reference_url,
        },
        {
          headers: { 
            token, 
            role: "admin",
          },
        }
      );
      if (response.data.status === "success") {
        handleCloseModal();
        if (homeworkForm.course_id) {
          setSelectedCourse(homeworkForm.course_id);
          fetchHomework(homeworkForm.course_id);
        } else if (selectedCourse) {
          fetchHomework(selectedCourse);
        }
        alert("Homework created successfully! Students have been notified.");
      }
    } catch (err) {
      console.error("Error creating homework:", err.response?.data || err);
      setError("Failed to create homework: " + (err.response?.data?.error || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewSubmissions = (homework) => {
    setSelectedHomework(homework);
    fetchSubmissions(homework.homework_id);
    setShowSubmissionsModal(true);
  };

  const handleViewNotifications = () => {
    fetchNotifications();
    setShowNotificationModal(true);
  };

  const handleGradeSubmission = async (submissionId, marks, feedback) => {
    try {
      const response = await axios.put(
        `http://localhost:3000/homework/grade/${submissionId}`,
        { marks_obtained: marks, feedback },
        {
          headers: { token, role: "admin" },
        }
      );
      if (response.data.status === "success") {
        fetchSubmissions(selectedHomework.homework_id);
        alert("Submission graded successfully!");
      }
    } catch (err) {
      setError("Failed to grade submission");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "graded":
        return <Badge bg="success">Graded</Badge>;
      case "submitted":
        return <Badge bg="warning">Submitted</Badge>;
      default:
        return <Badge bg="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <Container fluid style={{ padding: "20px" }}>
      <Row className="mb-4">
        <Col>
          <h2 style={{ fontWeight: "bold", color: "#333" }}>Manage Homework & Assignments</h2>
        </Col>
        <Col className="text-end">
          <Button variant="info" onClick={handleViewNotifications} className="me-2">
            🔔 Notifications ({notifications.filter((n) => !n.is_read).length})
          </Button>
          <Button variant="primary" onClick={handleOpenModal}>
            + Create Homework
          </Button>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" className="mb-4" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}

      <Row className="mb-4">
        <Col md={6}>
          <Form.Select
            value={selectedCourse}
            onChange={handleCourseChange}
            style={{ borderRadius: "10px", padding: "12px" }}
          >
            <option value="">Select a Course</option>
            {courses.map((course) => (
              <option key={course.course_id} value={course.course_id}>
                {course.course_name}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {selectedCourse && (
        <Row>
          {homeworkList.length > 0 ? (
            homeworkList.map((homework) => (
              <Col md={6} lg={4} key={homework.homework_id} className="mb-4">
                <Card
                  style={{
                    border: "none",
                    borderRadius: "15px",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  }}
                >
                  <Card.Header
                    style={{
                      background: "linear-gradient(135deg, #0b5e95 0%, #1a8fc4 100%)",
                      color: "white",
                      borderRadius: "15px 15px 0 0",
                    }}
                  >
                    <Card.Title className="mb-0">{homework.title}</Card.Title>
                  </Card.Header>
                  <Card.Body>
                    <Card.Text>{homework.description}</Card.Text>
                    <p className="mb-1">
                      <strong>Due Date:</strong> {formatDate(homework.due_date)}
                    </p>
                    <p className="mb-1">
                      <strong>Max Marks:</strong> {homework.max_marks}
                    </p>
                    <p className="mb-3">
                      <strong>Created By:</strong> {homework.created_by_name}
                    </p>
                    <Button
                      variant="outline-primary"
                      className="w-100"
                      onClick={() => handleViewSubmissions(homework)}
                    >
                      📋 View Submissions
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col>
              <Alert variant="info">No homework assigned for this course yet.</Alert>
            </Col>
          )}
        </Row>
      )}

      {/* Create Homework Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton style={{ background: "#0b5e95", color: "white" }}>
          <Modal.Title>Create New Homework</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreateHomework}>
            <Form.Group className="mb-3">
              <Form.Label>Select Course</Form.Label>
              <Form.Select
                value={homeworkForm.course_id}
                onChange={(e) => setHomeworkForm({ ...homeworkForm, course_id: e.target.value })}
                required
              >
                <option value="">Choose a course</option>
                {courses.map((course) => (
                  <option key={course.course_id} value={course.course_id}>
                    {course.course_name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={homeworkForm.title}
                onChange={(e) => setHomeworkForm({ ...homeworkForm, title: e.target.value })}
                required
                placeholder="Enter homework title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={homeworkForm.description}
                onChange={(e) => setHomeworkForm({ ...homeworkForm, description: e.target.value })}
                required
                placeholder="Enter homework description"
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Due Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={homeworkForm.due_date}
                    onChange={(e) => setHomeworkForm({ ...homeworkForm, due_date: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Marks</Form.Label>
                  <Form.Control
                    type="number"
                    value={homeworkForm.max_marks}
                    onChange={(e) => setHomeworkForm({ ...homeworkForm, max_marks: e.target.value })}
                    min="1"
                    max="100"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            {/* Reference Material URL */}
            <Form.Group className="mb-3">
              <Form.Label>Reference Material URL (Optional)</Form.Label>
              <Form.Control
                type="url"
                value={homeworkForm.reference_url || ""}
                onChange={(e) => setHomeworkForm({ ...homeworkForm, reference_url: e.target.value })}
                placeholder="Paste Google Drive, Dropbox, or any file URL"
              />
              <Form.Text className="text-muted">
                Students will see a "Download Reference" button if you add a URL
              </Form.Text>
            </Form.Group>

            <div className="text-end">
              <Button variant="secondary" onClick={handleCloseModal} className="me-2">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? "Creating..." : "Create Homework"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* View Submissions Modal */}
      <Modal show={showSubmissionsModal} onHide={() => setShowSubmissionsModal(false)} size="lg">
        <Modal.Header closeButton style={{ background: "#0b5e95", color: "white" }}>
          <Modal.Title>
            Submissions - {selectedHomework?.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {submissions.length > 0 ? (
            <>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Reg No</th>
                    <th>Submitted At</th>
                    <th>Status</th>
                    <th>Marks</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((submission) => (
                    <React.Fragment key={submission.submission_id}>
                      <tr>
                        <td>{submission.student_name}</td>
                        <td>{submission.reg_no}</td>
                        <td>{formatDate(submission.submitted_at)}</td>
                        <td>{getStatusBadge(submission.status)}</td>
                        <td>
                          {submission.marks_obtained !== null
                            ? `${submission.marks_obtained}/${selectedHomework?.max_marks}`
                            : "-"}
                        </td>
                        <td>
                          {submission.status !== "graded" && (
                            <GradingForm
                              submission={submission}
                              maxMarks={selectedHomework?.max_marks}
                              onGrade={handleGradeSubmission}
                            />
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan="6" style={{ backgroundColor: "#f8f9fa" }}>
                          <div className="p-2">
                            <strong>Submission:</strong>
                            <p className="mb-2 mt-1">{submission.submission_text || "No text submission"}</p>
                            {submission.submission_reference_url && (
                              <div className="mt-2">
                                <strong>Reference Link:</strong>{" "}
                                <a
                                  href={submission.submission_reference_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm btn-outline-primary ms-2"
                                >
                                  📎 View Student's Reference
                                </a>
                              </div>
                            )}
                            {submission.feedback && (
                              <div className="mt-2">
                                <strong>Feedback:</strong> {submission.feedback}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </Table>
            </>
          ) : (
            <Alert variant="warning">No submissions yet.</Alert>
          )}
        </Modal.Body>
      </Modal>

      {/* Notifications Modal */}
      <Modal show={showNotificationModal} onHide={() => setShowNotificationModal(false)} size="lg">
        <Modal.Header closeButton style={{ background: "#0b5e95", color: "white" }}>
          <Modal.Title>📬 Student Submission Notifications</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <Alert
                key={notif.notification_id}
                variant={notif.type === "submission" ? "info" : notif.is_read ? "secondary" : "primary"}
                className="mb-3"
              >
                <div className="d-flex align-items-start gap-3">
                  <div className={`bg-opacity-10 p-2 rounded ${notif.type === "submission" ? "bg-primary" : "bg-success"}`}>
                    {notif.type === "submission" ? (
                      <i className="bi bi-file-earmark-text fs-4 text-primary"></i>
                    ) : (
                      <i className="bi bi-book fs-4 text-success"></i>
                    )}
                  </div>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start">
                      <strong>{notif.title}</strong>
                      {!notif.is_read && (
                        <Badge bg="primary" className="ms-2">New</Badge>
                      )}
                    </div>
                    <p className="mb-1">{notif.message}</p>
                    <small className="text-muted">
                      {formatDate(notif.created_at)}
                    </small>
                  </div>
                </div>
              </Alert>
            ))
          ) : (
            <Alert variant="info" className="text-center py-4">
              <i className="bi bi-bell-slash fs-1 d-block mb-2"></i>
              No notifications yet
            </Alert>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

// Grading Form Component
const GradingForm = ({ submission, maxMarks, onGrade }) => {
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onGrade(submission.submission_id, marks, feedback);
    setShowForm(false);
  };

  if (!showForm) {
    return (
      <Button variant="outline-primary" size="sm" onClick={() => setShowForm(true)}>
        Grade
      </Button>
    );
  }

  return (
    <Form onSubmit={handleSubmit} size="sm">
      <Form.Control
        type="number"
        placeholder="Marks"
        value={marks}
        onChange={(e) => setMarks(e.target.value)}
        min="0"
        max={maxMarks}
        className="mb-2"
        required
      />
      <Form.Control
        type="text"
        placeholder="Feedback"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        className="mb-2"
      />
      <div className="d-flex gap-2">
        <Button type="submit" size="sm" variant="primary">
          Save
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={() => setShowForm(false)}>
          Cancel
        </Button>
      </div>
    </Form>
  );
};

export default ManageHomework;
