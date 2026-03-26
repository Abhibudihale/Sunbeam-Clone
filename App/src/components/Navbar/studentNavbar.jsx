import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown, Modal, Form, Button, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import logo from "../../assets/logo.png";
import "./navbar.css";
import { useSession } from "../../Context/SessionContext";
import { getStudentProfile, updateStudentProfile, changeStudentPassword } from "../../Services/student_services";
import axios from "axios";

function StudentNavbar() {
  const navigate = useNavigate();
  const { logout, user } = useSession();
  const [studentName, setStudentName] = useState("Student");
  
  // Profile state
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    mobile_no: "",
    profile_pic: ""
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  
  // Change password modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [passwordError, setPasswordError] = useState(null);
  const [changingPassword, setChangingPassword] = useState(false);

  // Notifications state
  const [pendingHomework, setPendingHomework] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    const name = sessionStorage.getItem("student_name") || "Student";
    setStudentName(name);
    fetchProfile();
    fetchNotifications();
  }, []);

  const fetchProfile = async () => {
    try {
      setProfileLoading(true);
      const result = await getStudentProfile();
      if (result.status === "success") {
        setProfile(result.data || {});
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setProfileLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const [homeworkRes, notifRes] = await Promise.all([
        axios.get("http://localhost:3000/homework/student/my-homework", {
          headers: { token, role: "student" },
        }),
        axios.get("http://localhost:3000/homework/student/notifications", {
          headers: { token, role: "student" },
        }),
      ]);
      
      if (homeworkRes.data.status === "success") {
        const pending = homeworkRes.data.data.filter(h => !h.submission_status);
        setPendingHomework(pending);
      }
      
      if (notifRes.data.status === "success") {
        setNotifications(notifRes.data.data);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Profile handlers
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSaving(true);

    try {
      const result = await updateStudentProfile(profile);
      if (result.status === "success") {
        toast.success("Profile updated successfully!");
        sessionStorage.setItem("student_name", profile.name);
        setStudentName(profile.name);
      } else {
        toast.error(result.error || "Failed to update profile");
      }
    } catch (err) {
      toast.error("Error updating profile: " + err.message);
      console.error(err);
    } finally {
      setProfileSaving(false);
    }
  };

  // Password handlers
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError(null);

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError("New password and confirm password do not match");
      return;
    }

    if (passwordData.new_password.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }

    setChangingPassword(true);

    try {
      const result = await changeStudentPassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      });

      if (result.status === "success") {
        toast.success("Password changed successfully!");
        setShowPasswordModal(false);
        setPasswordData({
          current_password: "",
          new_password: "",
          confirm_password: ""
        });
      } else {
        setPasswordError(result.error || "Failed to change password");
      }
    } catch (err) {
      setPasswordError("Error changing password: " + err.message);
      console.error(err);
    } finally {
      setChangingPassword(false);
    }
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });
  };

  return (
    <>
      <nav className="navbar shadow-sm" style={{ backgroundColor: "#0b5e95" }}>
        <div className="container-fluid px-4 d-flex align-items-center">

          <div className="d-flex align-items-center gap-4">

            <Link
              className="navbar-brand d-flex align-items-center"
              to="/"
            >
              <img src={logo} alt="Sunbeam" style={{ height: "35px" }} />
            </Link>

            <Link className="nav-link text-white" to="/">
              Home
            </Link>

            <Link className="nav-link text-white" to="/courses">
              Courses
            </Link>

            <Link className="nav-link text-white" to="/about">
              About
            </Link>

            <div className="d-flex gap-2">
              <input
                className="form-control form-control-sm rounded-pill"
                placeholder="Search courses"
                style={{ width: "280px" }}
              />
              <button className="btn btn-outline-light btn-sm rounded-pill">
                Search
              </button>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3 ms-auto">
            
            {/* Notification Bell */}
            <Dropdown show={showNotifications} onToggle={(isOpen) => setShowNotifications(isOpen)}>
              <Dropdown.Toggle 
                variant="link" 
                className="text-white position-relative p-2"
                style={{ textDecoration: 'none' }}
              >
                <i className="bi bi-bell fs-5"></i>
                {pendingHomework.length > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {pendingHomework.length > 9 ? '9+' : pendingHomework.length}
                    <span className="visually-hidden">pending homework</span>
                  </span>
                )}
              </Dropdown.Toggle>

              <Dropdown.Menu className="shadow" style={{ width: "320px", maxHeight: "400px" }}>
                <Dropdown.Header className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold">Notifications</span>
                  {pendingHomework.length > 0 && (
                    <span className="badge bg-warning text-dark">{pendingHomework.length} Pending</span>
                  )}
                </Dropdown.Header>
                <Dropdown.Divider />
                
                {loadingNotifications ? (
                  <div className="text-center py-3">
                    <div className="spinner-border spinner-border-sm" role="status"></div>
                  </div>
                ) : pendingHomework.length > 0 ? (
                  pendingHomework.slice(0, 5).map((hw) => (
                    <Dropdown.Item 
                      key={hw.homework_id} 
                      as={Link} 
                      to="/student/homework"
                      onClick={() => setShowNotifications(false)}
                      className=""
                    >
                      <div className="d-flex align-items-start gap-2">
                        <i className="bi bi-book text-warning mt-1"></i>
                        <div>
                          <div className="fw-semibold small">{hw.title}</div>
                          <div className="small text-muted">{hw.course_name}</div>
                          <div className="small text-danger">
                            Due: {new Date(hw.due_date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </Dropdown.Item>
                  ))
                ) : (
                  <Dropdown.Item disabled>
                    <div className="text-center text-muted py-3">
                      <i className="bi bi-check-circle fs-4 d-block mb-1"></i>
                      All caught up!
                    </div>
                  </Dropdown.Item>
                )}
                
                {pendingHomework.length > 0 && (
                  <>
                    <Dropdown.Divider />
                    <Dropdown.Item 
                      as={Link} 
                      to="/student/homework"
                      onClick={() => setShowNotifications(false)}
                      className="text-center text-primary"
                    >
                      View All Homework
                    </Dropdown.Item>
                  </>
                )}
              </Dropdown.Menu>
            </Dropdown>

            {/* Profile Dropdown */}
            <Dropdown align="end">
              <Dropdown.Toggle 
                variant="light" 
                size="sm" 
                className="d-flex align-items-center gap-2"
                id="profile-dropdown"
              >
                <i className="bi bi-person-circle"></i>
                {studentName}
              </Dropdown.Toggle>

              <Dropdown.Menu className="shadow">
                <Dropdown.Header>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-person-circle fs-4"></i>
                    <div>
                      <div className="fw-bold">{studentName}</div>
                      <div className="small text-muted">{user?.email}</div>
                      <span className="badge bg-success mt-1">Student</span>
                    </div>
                  </div>
                </Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item 
                  onClick={() => setProfile({...profile, name: profile.name || studentName})}
                  data-bs-toggle="modal"
                  data-bs-target="#profileModal"
                >
                  <i className="bi bi-person me-2"></i>My Profile
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/student/homework">
                  <i className="bi bi-book me-2"></i>My Homework
                </Dropdown.Item>
                <Dropdown.Item 
                  onClick={() => setShowPasswordModal(true)}
                >
                  <i className="bi bi-key me-2"></i>Change Password
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  <i className="bi bi-box-arrow-right me-2"></i>Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>

        </div>
      </nav>

      {/* Profile Modal */}
      <div className="modal fade" id="profileModal" tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title">My Profile</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              {profileLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2">Loading profile...</p>
                </div>
              ) : (
                <Form onSubmit={handleProfileSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={profile.name || ""}
                      onChange={handleProfileChange}
                      required
                      placeholder="Enter your name"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={profile.email || ""}
                      disabled
                      readOnly
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Mobile Number</Form.Label>
                    <Form.Control
                      type="text"
                      name="mobile_no"
                      value={profile.mobile_no || ""}
                      onChange={handleProfileChange}
                      placeholder="Enter mobile number"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Profile Picture URL</Form.Label>
                    <Form.Control
                      type="url"
                      name="profile_pic"
                      value={profile.profile_pic || ""}
                      onChange={handleProfileChange}
                      placeholder="https://example.com/profile.jpg"
                    />
                  </Form.Group>

                  <div className="d-flex gap-2">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={profileSaving}
                    >
                      {profileSaving ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      data-bs-dismiss="modal"
                    >
                      Cancel
                    </Button>
                  </div>
                </Form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)} centered>
        <Modal.Header closeButton className="bg-warning text-dark">
          <Modal.Title>Change Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {passwordError && (
            <Alert variant="danger" className="mb-3">
              {passwordError}
            </Alert>
          )}

          <Form onSubmit={handlePasswordChange}>
            <Form.Group className="mb-3">
              <Form.Label>Current Password</Form.Label>
              <Form.Control
                type="password"
                name="current_password"
                value={passwordData.current_password}
                onChange={handlePasswordInputChange}
                required
                placeholder="Enter current password"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                name="new_password"
                value={passwordData.new_password}
                onChange={handlePasswordInputChange}
                required
                placeholder="Enter new password"
              />
              <Form.Text className="text-muted">
                Password must be at least 6 characters
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirm New Password</Form.Label>
              <Form.Control
                type="password"
                name="confirm_password"
                value={passwordData.confirm_password}
                onChange={handlePasswordInputChange}
                required
                placeholder="Confirm new password"
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button
                type="submit"
                variant="warning"
                disabled={changingPassword}
              >
                {changingPassword ? "Changing..." : "Change Password"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default StudentNavbar;
