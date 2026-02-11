import { useEffect, useState } from "react";
import API from "../../api/axios";

interface Rating {
  id: number;
  userName: string;
  rating: number;
}

interface StoreData {
  name: string;
  averageRating: number;
  ratings: Rating[];
}

const StoreRatings = () => {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRatings = async () => {
      try {
        const res = await API.get("/store-owner/ratings"); // Backend endpoint
        setStore(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRatings();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!store) return <div>No ratings available</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Store Ratings Dashboard</h1>

      <div className="bg-white shadow rounded p-6 mb-6">
        <h2 className="text-xl font-semibold mb-2">{store.name}</h2>
        <p className="text-gray-700">
          Average Rating:{" "}
          <span className="font-bold">{store.averageRating.toFixed(2)}</span>
        </p>
      </div>

      <h2 className="text-xl font-bold mb-4">Submitted Ratings</h2>
      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-4 py-2">User Name</th>
              <th className="border px-4 py-2">Rating</th>
            </tr>
          </thead>
          <tbody>
            {store.ratings.map(r => (
              <tr key={r.id}>
                <td className="border px-4 py-2">{r.userName}</td>
                <td className="border px-4 py-2">{r.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StoreRatings;
