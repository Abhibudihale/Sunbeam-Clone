import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Modal,
  Badge,
  Spinner,
  Alert,
} from "react-bootstrap";
import axios from "axios";
import { useSession } from "../../Context/SessionContext";

const Homework = () => {
  const [homeworkList, setHomeworkList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [submissionReferenceUrl, setSubmissionReferenceUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { user } = useSession();
  const token = sessionStorage.getItem("token");

  // Fetch homework for student
  useEffect(() => {
    const fetchHomework = async () => {
      try {
        console.log("Fetching homework...");
        const response = await axios.get(
          "http://localhost:3000/homework/student/my-homework",
          {
            headers: { token, role: "student" },
          }
        );
        console.log("Homework response:", response.data);
        if (response.data.status === "success") {
          setHomeworkList(response.data.data || []);
        } else {
          setError(response.data.error || "Failed to fetch homework");
        }
      } catch (err) {
        console.error("Error fetching homework:", err);
        setError("Failed to fetch homework: " + (err.response?.data?.error || err.message));
      } finally {
        setLoading(false);
      }
    };
    
    if (token) {
      fetchHomework();
    } else {
      setLoading(false);
      setError("Please login to view homework");
    }
  }, [token]);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:3000/homework/student/notifications",
        {
          headers: { token, role: "student" },
        }
      );
      if (response.data.status === "success") {
        setNotifications(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications");
    }
  };

  const handleViewNotifications = () => {
    fetchNotifications();
    setShowNotificationModal(true);
  };

  const handleOpenSubmitModal = (homework) => {
    setSelectedHomework(homework);
    setSubmissionText(homework.submission_text || "");
    setSubmissionReferenceUrl(homework.submission_reference_url || "");
    setShowSubmitModal(true);
  };

  const handleCloseSubmitModal = () => {
    setShowSubmitModal(false);
    setSelectedHomework(null);
    setSubmissionText("");
    setSubmissionReferenceUrl("");
  };

  const handleSubmitHomework = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await axios.post(
        "http://localhost:3000/homework/submit",
        {
          homework_id: selectedHomework.homework_id,
          course_id: selectedHomework.course_id,
          submission_text: submissionText,
          submission_reference_url: submissionReferenceUrl,
        },
        {
          headers: { token, role: "student" },
        }
      );
      if (response.data.status === "success") {
        handleCloseSubmitModal();
        // Refresh homework list
        const homeworkResponse = await axios.get(
          "http://localhost:3000/homework/student/my-homework",
          {
            headers: { token, role: "student" },
          }
        );
        if (homeworkResponse.data.status === "success") {
          setHomeworkList(homeworkResponse.data.data);
        }
        alert("Homework submitted successfully!");
      }
    } catch (err) {
      setError("Failed to submit homework");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await axios.put(
        `http://localhost:3000/homework/notifications/${notificationId}/read`,
        {},
        {
          headers: { token, role: "student" },
        }
      );
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark notification as read");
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

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const getStatusBadge = (homework) => {
    if (homework.submission_status === "graded") {
      return <Badge bg="success">Graded ({homework.marks_obtained}/{homework.max_marks})</Badge>;
    } else if (homework.submission_status === "submitted") {
      return <Badge bg="primary">Submitted</Badge>;
    } else if (isOverdue(homework.due_date)) {
      return <Badge bg="danger">Overdue</Badge>;
    } else {
      return <Badge bg="warning">Pending</Badge>;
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

  // Get unread notification count
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <Container fluid style={{ padding: "20px" }}>
      <Row className="mb-4">
        <Col>
          <h2 style={{ fontWeight: "bold", color: "#333" }}>My Homework & Assignments</h2>
        </Col>
        <Col className="text-end">
          <Button variant="info" onClick={handleViewNotifications}>
            🔔 Notifications {unreadCount > 0 && `(${unreadCount})`}
          </Button>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" className="mb-4" onClose={() => setError("")} dismissible>
          {error}
        </Alert>
      )}

      <Row>
        {homeworkList.length > 0 ? (
          homeworkList.map((homework) => (
            <Col md={6} lg={4} key={homework.homework_id} className="mb-4">
              <Card
                className="homework-card"
                style={{
                  border: "none",
                  borderRadius: "15px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                }}
              >
                <Card.Header
                  style={{
                    background: isOverdue(homework.due_date)
                      ? "linear-gradient(135deg, #dc3545 0%, #c82333 100%)"
                      : "linear-gradient(135deg, #0b5e95 0%, #1a8fc4 100%)",
                    color: "white",
                    borderRadius: "15px 15px 0 0",
                  }}
                >
                  <Card.Title className="mb-0 d-flex justify-content-between align-items-center">
                    <span>{homework.title}</span>
                    {getStatusBadge(homework)}
                  </Card.Title>
                </Card.Header>
                <Card.Body>
                  <Badge bg="info" className="mb-2">
                    {homework.course_name}
                  </Badge>
                  <Card.Text>{homework.description}</Card.Text>
                  
                  <Row className="mb-3">
                    <Col>
                      <small className="text-muted">
                        <strong>Due Date:</strong> {formatDate(homework.due_date)}
                      </small>
                    </Col>
                    <Col>
                      <small className="text-muted">
                        <strong>Max Marks:</strong> {homework.max_marks}
                      </small>
                    </Col>
                  </Row>

                  {homework.submission_status === "graded" && (
                    <Alert variant="success" className="mb-3">
                      <strong>Feedback:</strong> {homework.feedback || "No feedback provided"}
                    </Alert>
                  )}

                  {homework.submission_status === "submitted" && !homework.feedback && (
                    <Alert variant="info" className="mb-3">
                      Your submission is under review.
                    </Alert>
                  )}

                  <div className="d-flex gap-2">
                    <Button
                      variant={homework.submission_status ? "outline-primary" : "primary"}
                      onClick={() => handleOpenSubmitModal(homework)}
                      className="flex-grow-1"
                    >
                      {homework.submission_status === "submitted"
                        ? "✏️ Update Submission"
                        : "📝 Submit Homework"}
                    </Button>
                    {homework.reference_url && (
                      <Button
                        variant="outline-secondary"
                        href={homework.reference_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        📎 Download Reference
                      </Button>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        ) : (
          <Col>
            <Alert variant="info">
              No homework assigned for your courses yet.
            </Alert>
          </Col>
        )}
      </Row>

      {/* Notifications Modal */}
      <Modal show={showNotificationModal} onHide={() => setShowNotificationModal(false)} size="lg">
        <Modal.Header closeButton style={{ background: "#0b5e95", color: "white" }}>
          <Modal.Title>📬 Your Notifications</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <Alert
                key={notif.notification_id}
                variant={notif.is_read ? "secondary" : "primary"}
                className="mb-2"
                onClick={() => !notif.is_read && handleMarkNotificationRead(notif.notification_id)}
                style={{ cursor: notif.is_read ? "default" : "pointer" }}
              >
                {!notif.is_read && <Badge bg="danger" className="me-2">New</Badge>}
                <strong>{notif.title}</strong>
                <p className="mb-0">{notif.message}</p>
                <small className="text-muted">{formatDate(notif.created_at)}</small>
              </Alert>
            ))
          ) : (
            <Alert variant="info">No notifications yet.</Alert>
          )}
        </Modal.Body>
      </Modal>

      {/* Submit Homework Modal */}
      <Modal show={showSubmitModal} onHide={handleCloseSubmitModal} size="lg">
        <Modal.Header closeButton style={{ background: "#0b5e95", color: "white" }}>
          <Modal.Title>📝 Submit Homework - {selectedHomework?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info" className="mb-3">
            <strong>Course:</strong> {selectedHomework?.course_name} |{" "}
            <strong>Due Date:</strong> {selectedHomework && formatDate(selectedHomework.due_date)} |{" "}
            <strong>Max Marks:</strong> {selectedHomework?.max_marks}
          </Alert>
          <Form onSubmit={handleSubmitHomework}>
            <Form.Group className="mb-3">
              <Form.Label>Your Answer/Submission</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                required
                placeholder="Enter your answer or paste your work here..."
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Reference Link (Optional)</Form.Label>
              <Form.Control
                type="url"
                value={submissionReferenceUrl}
                onChange={(e) => setSubmissionReferenceUrl(e.target.value)}
                placeholder="Paste Google Drive, GitHub, or any reference URL"
              />
              <Form.Text className="text-muted">
                Add a link to your work (e.g., Google Drive, GitHub, Dropbox) for the admin to review
              </Form.Text>
            </Form.Group>
            
            <Form.Text className="text-muted">
              You can type your answer directly or paste any relevant content here.
              If you have a file to upload, please contact your instructor.
            </Form.Text>
            <div className="text-end mt-3">
              <Button variant="secondary" onClick={handleCloseSubmitModal} className="me-2">
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Homework"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Homework;
