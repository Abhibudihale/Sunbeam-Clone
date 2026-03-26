import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import { useSession } from "../../Context/SessionContext";

function DefaultNavbar() {
  const navigate = useNavigate();
  const { isLoggedIn, isStudent } = useSession();

  return (
    <nav className="navbar shadow-sm" style={{ backgroundColor: "#0b5e95" }}>
      <div className="container-fluid px-4 d-flex align-items-center">

        {/* LEFT SIDE : Logo + Links + Search */}
        <div className="d-flex align-items-center gap-4">

          {/* Logo */}
          <Link className="navbar-brand d-flex align-items-center" to="/">
            <img
              src={logo}
              alt="Sunbeam"
              style={{ height: "35px" }}
            />
          </Link>

          {/* Links */}
          <Link className="nav-link text-white" to="/">Home</Link>
          <Link className="nav-link text-white" to="/courses">Courses</Link>
          <Link className="nav-link text-white" to="/about">About</Link>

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

        {/* RIGHT SIDE : Login or User Menu */}
        <div className="d-flex align-items-center gap-3 ms-auto">
          {isLoggedIn() ? (
            isStudent() ? (
              <Link to="/courses" className="btn btn-light btn-sm">
                My Courses
              </Link>
            ) : (
              <Link to="/admin/dashboard" className="btn btn-light btn-sm">
                Admin Dashboard
              </Link>
            )
          ) : (
            <button
              className="btn btn-light btn-sm"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          )}
        </div>

      </div>
    </nav>
  );
}

export default DefaultNavbar;
