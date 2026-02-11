import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

interface Stats {
  totalStores: number;
  submittedRatings: number;
}

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalStores: 0,
    submittedRatings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/user/dashboard"); // Backend endpoint
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Welcome, {user?.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white shadow rounded p-6 text-center">
          <h2 className="text-xl font-semibold mb-2">Total Stores</h2>
          <p className="text-3xl font-bold">{stats.totalStores}</p>
        </div>
        <div className="bg-white shadow rounded p-6 text-center">
          <h2 className="text-xl font-semibold mb-2">Your Submitted Ratings</h2>
          <p className="text-3xl font-bold">{stats.submittedRatings}</p>
        </div>
      </div>

      <div className="mt-6">
        <Link
          to="/user/stores"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Go to Stores & Submit Ratings
        </Link>
      </div>
    </div>
  );
};

export default UserDashboard;
