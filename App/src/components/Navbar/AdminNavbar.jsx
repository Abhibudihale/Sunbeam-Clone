import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown, Badge } from "react-bootstrap";
import { useSession } from "../../Context/SessionContext";
import logo from "../../assets/logo.png";
import "./navbar.css";
import axios from "axios";

function AdminNavbar() {
    const navigate = useNavigate();
    const { logout } = useSession();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const token = sessionStorage.getItem("token");

    useEffect(() => {
        fetchNotifications();
        // Refresh notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await axios.get("http://localhost:3000/homework/notifications", {
                headers: { token, role: "admin" },
            });
            
            if (response.data.status === "success") {
                const allNotifs = response.data.data;
                setNotifications(allNotifs);
                setUnreadCount(allNotifs.filter(n => !n.is_read).length);
            }
        } catch (err) {
            console.error("Error fetching notifications:", err);
        } finally {
            setLoading(false);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case "submission":
                return <i className="bi bi-file-earmark-text text-primary"></i>;
            case "homework":
                return <i className="bi bi-book text-success"></i>;
            case "grades":
                return <i className="bi bi-star text-warning"></i>;
            default:
                return <i className="bi bi-bell text-info"></i>;
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="navbar shadow-sm" style={{ backgroundColor: "#0b5e95" }}>
            <div className="container-fluid px-4 d-flex align-items-center">

                {/* LEFT SIDE */}
                <div className="d-flex align-items-center gap-4">

                    {/* Logo */}
                    <Link className="navbar-brand d-flex align-items-center" to="/admin/dashboard">
                        <img src={logo} alt="Sunbeam" style={{ height: "35px" }} />
                    </Link>

                    <Link className="nav-link text-white" to="/admin/dashboard">Home</Link>
                    <Link className="nav-link text-white" to="/about">About</Link>

                    {/* ADMIN DROPDOWN (HOVER) */}
                    <div className="nav-item dropdown-hover">
                        <span className="nav-link text-white dropdown-label">
                            Admin ▾
                        </span>

                        <div className="dropdown-menu-custom">
                            <Link to="/admin/manage-courses">Manage Courses</Link>
                            <Link to="/admin/manage-videos">Manage Videos</Link>
                            <Link to="/admin/manage-homework">Manage Homework</Link>
                            <Link to="/admin/enrolled-students">Enrolled Students</Link>
                        </div>
                    </div>

                    {/* Search */}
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

                {/* RIGHT SIDE */}
                <div className="d-flex align-items-center gap-3 ms-auto">
                    
                    {/* Notification Bell */}
                    <Dropdown show={false} onToggle={() => {}}>
                        <Dropdown.Toggle 
                            variant="link" 
                            className="text-white position-relative p-2"
                            style={{ textDecoration: 'none' }}
                        >
                            <i className="bi bi-bell fs-5"></i>
                            {unreadCount > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                    <span className="visually-hidden">unread notifications</span>
                                </span>
                            )}
                        </Dropdown.Toggle>

                        <Dropdown.Menu className="shadow" style={{ width: "350px", maxHeight: "450px" }}>
                            <Dropdown.Header className="d-flex justify-content-between align-items-center">
                                <span className="fw-bold">Notifications</span>
                                {unreadCount > 0 && (
                                    <Badge bg="warning text-dark">{unreadCount} New</Badge>
                                )}
                            </Dropdown.Header>
                            <Dropdown.Divider />
                            
                            {notifications.length > 0 ? (
                                notifications.slice(0, 8).map((notif) => (
                                    <Dropdown.Item 
                                        key={notif.notification_id}
                                        className={!notif.is_read ? "bg-light" : ""}
                                    >
                                        <div className="d-flex align-items-start gap-2">
                                            <div className="bg-primary bg-opacity-10 p-2 rounded">
                                                {getNotificationIcon(notif.type)}
                                            </div>
                                            <div className="flex-grow-1">
                                                <div className="d-flex justify-content-between">
                                                    <span className="fw-semibold small">{notif.title}</span>
                                                    <span className="text-muted small">{formatTime(notif.created_at)}</span>
                                                </div>
                                                <p className="mb-1 small text-muted">{notif.message}</p>
                                                {!notif.is_read && (
                                                    <Badge bg="primary" className="mt-1">New</Badge>
                                                )}
                                            </div>
                                        </div>
                                    </Dropdown.Item>
                                ))
                            ) : (
                                <Dropdown.Item disabled>
                                    <div className="text-center text-muted py-4">
                                        <i className="bi bi-bell-slash fs-4 d-block mb-1"></i>
                                        No notifications yet
                                    </div>
                                </Dropdown.Item>
                            )}

                            {notifications.length > 0 && (
                                <>
                                    <Dropdown.Divider />
                                    <Dropdown.Item 
                                        as={Link} 
                                        to="/admin/manage-homework"
                                        className="text-center text-primary"
                                    >
                                        View All in Homework →
                                    </Dropdown.Item>
                                </>
                            )}
                        </Dropdown.Menu>
                    </Dropdown>

                    <button onClick={handleLogout} className="btn btn-danger btn-sm">
                        Logout
                    </button>
                </div>

            </div>
        </nav>
    );
}

export default AdminNavbar;
