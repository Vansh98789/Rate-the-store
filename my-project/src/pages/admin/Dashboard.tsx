import { useEffect, useState } from "react";
import API from "../../api/axios";

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/admin/dashboard"); 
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
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white shadow rounded p-6 text-center">
          <h2 className="text-xl font-semibold mb-2">Total Users</h2>
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
        </div>
        <div className="bg-white shadow rounded p-6 text-center">
          <h2 className="text-xl font-semibold mb-2">Total Stores</h2>
          <p className="text-3xl font-bold">{stats.totalStores}</p>
        </div>
        <div className="bg-white shadow rounded p-6 text-center">
          <h2 className="text-xl font-semibold mb-2">Total Ratings</h2>
          <p className="text-3xl font-bold">{stats.totalRatings}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
