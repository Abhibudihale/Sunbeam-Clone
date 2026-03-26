import { useState, useEffect } from "react";
import { Modal, Button, Badge } from "react-bootstrap";
import axios from "axios";
import { Bell, X, Book } from "react-bootstrap-icons";

function NotificationPopup({ show, onHide }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    if (show) {
      fetchUnreadNotifications();
    }
  }, [show]);

  const fetchUnreadNotifications = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/homework/student/notifications", {
        headers: { token, role: "student" },
      });

      if (response.data.status === "success") {
        // Filter to only show homework notifications that are unread
        const unreadHomework = response.data.data.filter(
          (n) => n.type === "homework" && !n.is_read
        );
        setNotifications(unreadHomework);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(
        `http://localhost:3000/homework/notifications/${notificationId}/read`,
        {},
        { headers: { token, role: "student" } }
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleClose = async () => {
    // Mark all displayed notifications as read
    const unreadIds = notifications.map((n) => n.notification_id);
    for (const id of unreadIds) {
      await markAsRead(id);
    }
    onHide();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      size="lg"
      backdrop="static"
      className="notification-popup"
    >
      <Modal.Header
        style={{
          background: "linear-gradient(135deg, #0b5e95 0%, #1a8fc4 100%)",
          color: "white",
          border: "none",
        }}
      >
        <Modal.Title className="d-flex align-items-center gap-2">
          <Bell size={24} />
          <span>Homework Notifications</span>
          {notifications.length > 0 && (
            <Badge bg="danger" className="ms-2">
              {notifications.length} New
            </Badge>
          )}
        </Modal.Title>
        <Button
          variant="link"
          onClick={handleClose}
          className="btn-close-white"
          style={{ position: "absolute", right: "15px", top: "50%", transform: "translateY(-50%)" }}
        >
          <X size={24} color="white" />
        </Button>
      </Modal.Header>

      <Modal.Body style={{ maxHeight: "60vh", overflowY: "auto" }}>
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2 text-muted">Loading notifications...</p>
          </div>
        ) : notifications.length > 0 ? (
          <div className="notification-list">
            {notifications.map((notification) => (
              <div
                key={notification.notification_id}
                className="notification-item p-3 mb-3 rounded border-start border-4"
                style={{
                  background: "#f8f9fa",
                  borderColor: "#0b5e95",
                }}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="bg-primary bg-opacity-10 p-2 rounded"
                    style={{ minWidth: "45px", textAlign: "center" }}
                  >
                    <Book size={22} className="text-primary" />
                  </div>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 className="mb-0 fw-bold text-primary">
                        {notification.title}
                      </h6>
                      <small className="text-muted">
                        {formatDate(notification.created_at)}
                      </small>
                    </div>
                    <p className="mb-2 text-dark" style={{ whiteSpace: "pre-wrap" }}>
                      {notification.message}
                    </p>
                    {notification.related_id && (
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => {
                          markAsRead(notification.notification_id);
                          // Navigate to homework page - you can add router navigation here
                        }}
                      >
                        View Homework
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5">
            <Bell size={48} className="text-muted mb-3" />
            <h5 className="text-muted">No New Notifications</h5>
            <p className="text-muted mb-0">
              You don't have any unread homework notifications.
            </p>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer
        style={{
          background: "#f8f9fa",
          borderTop: "1px solid #dee2e6",
        }}
      >
        <Button
          variant="secondary"
          onClick={handleClose}
          className="px-4"
        >
          {notifications.length > 0 ? "Got It!" : "Close"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default NotificationPopup;
