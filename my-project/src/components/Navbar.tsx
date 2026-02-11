import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-blue-600 text-white p-4 flex justify-between items-center">
      <div className="font-bold text-xl">Store Ratings App</div>
      <div className="space-x-4">
        {user ? (
          <>
            {user.role === "admin" && <Link to="/admin/dashboard">Dashboard</Link>}
            {user.role === "user" && <Link to="/user/stores">Stores</Link>}
            {user.role === "store_owner" && <Link to="/store-owner/dashboard">Dashboard</Link>}
            <button
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
              onClick={logout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/signup" className="hover:underline">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
