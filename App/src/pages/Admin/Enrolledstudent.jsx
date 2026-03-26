import { useEffect, useState } from "react";
import { getEnrolledStudents } from "../../Services/admin_services";

function EnrolledStudents() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("reg_no");
  const [order, setOrder] = useState("asc");

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [search, courseFilter, sortBy, order, students]);

  const loadStudents = async () => {
    try {
      const res = await getEnrolledStudents(token);

      const all = [];
      res.data.forEach(course => {
        course.students.forEach(s => {
          all.push({
            ...s,
            course_name: course.course_name
          });
        });
      });

      setStudents(all);
      setFiltered(all);
    } catch (err) {
      alert("Please login to access");
    }
  };

  const applyFilters = () => {
    let data = [...students];

    if (search) {
      data = data.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.mobile_no.includes(search)
      );
    }

    if (courseFilter !== "ALL") {
      data = data.filter(s => s.course_name === courseFilter);
    }

    data.sort((a, b) => {
      if (order === "asc") return a[sortBy] > b[sortBy] ? 1 : -1;
      return a[sortBy] < b[sortBy] ? 1 : -1;
    });

    setFiltered(data);
  };

  const courses = ["ALL", ...new Set(students.map(s => s.course_name))];

  return (
    <div className="container mt-4">

      {/* INLINE CSS */}
      <style>
        {`
          .admin-card {
            border-radius: 14px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.08);
          }

          .filter-card {
            background: linear-gradient(135deg, #e3f2fd, #ffffff);
          }

          .hover-row:hover {
            background-color: #f1f9ff;
            transform: scale(1.01);
            transition: all 0.2s ease-in-out;
          }

          .badge-course {
            background-color: #0dcaf0;
            color: #000;
            padding: 6px 10px;
            border-radius: 20px;
            font-size: 0.85rem;
          }

          .search-input:focus {
            box-shadow: 0 0 0 0.2rem rgba(13,110,253,.25);
          }
        `}
      </style>

      <h3 className="text-primary fw-bold mb-3">
        🎓 Registered Students
      </h3>

      {/* FILTER BAR */}
      <div className="card admin-card filter-card mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-center">

            <div className="col-md-3">
              <select
                className="form-select"
                value={courseFilter}
                onChange={e => setCourseFilter(e.target.value)}
              >
                {courses.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <input
                type="text"
                className="form-control search-input"
                placeholder="🔍 Search by name, email or mobile"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <select
                className="form-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="reg_no">Sort by Reg No</option>
                <option value="name">Sort by Name</option>
              </select>
            </div>

            <div className="col-md-2">
              <button
                className="btn btn-outline-primary w-100"
                onClick={() =>
                  setOrder(order === "asc" ? "desc" : "asc")
                }
              >
                {order === "asc" ? "⬆ Asc" : "⬇ Desc"}
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="card admin-card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-primary">
              <tr>
                <th>#</th>
                <th>Reg No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Course</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No students found
                  </td>
                </tr>
              ) : (
                filtered.map((s, i) => (
                  <tr key={i} className="hover-row">
                    <td>{i + 1}</td>
                    <td>{s.reg_no}</td>
                    <td className="fw-semibold">{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.mobile_no}</td>
                    <td>
                      <span className="badge-course">
                        {s.course_name}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default EnrolledStudents;