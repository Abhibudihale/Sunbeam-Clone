import DefaultNavbar from "./DefaultNavbar";
import StudentNavbar from "./studentNavbar";
import AdminNavbar from "./AdminNavbar";
import { useSession } from "../../Context/SessionContext";

function Navbar() {
  const { user, isAdmin, isStudent } = useSession();

  if (isAdmin()) {
    return <AdminNavbar />;
  }

  if (isStudent()) {
    return <StudentNavbar />;
  }

  return <DefaultNavbar />;
}

export default Navbar;
