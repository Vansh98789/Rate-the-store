import { useEffect, useState } from "react";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
interface Store {
  id: number;
  name: string;
  address: string;
  overallRating: number;
  userRating?: number;
}

const UserStores = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState<{ [key: number]: number }>({});

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await API.get("/user/stores");
        setStores(res.data.stores);
        const initialRatings: { [key: number]: number } = {};
        res.data.stores.forEach((s: Store) => {
          initialRatings[s.id] = s.userRating || 0;
        });
        setRatings(initialRatings);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  const handleRatingChange = (storeId: number, value: number) => {
    setRatings(prev => ({ ...prev, [storeId]: value }));
  };

  const submitRating = async (storeId: number) => {
    try {
      await API.post(`/user/stores/${storeId}/rate`, {
        rating: ratings[storeId],
      });
      alert("Rating submitted!");
    } catch (err) {
      console.error(err);
      alert("Failed to submit rating");
    }
  };

  const filteredStores = stores.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.address.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Stores</h1>
      <input
        type="text"
        placeholder="Search by name or address"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="border p-2 mb-4 w-full rounded"
      />
      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-4 py-2">Name</th>
              <th className="border px-4 py-2">Address</th>
              <th className="border px-4 py-2">Overall Rating</th>
              <th className="border px-4 py-2">Your Rating</th>
              <th className="border px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStores.map(store => (
              <tr key={store.id}>
                <td className="border px-4 py-2">{store.name}</td>
                <td className="border px-4 py-2">{store.address}</td>
                <td className="border px-4 py-2">{store.overallRating.toFixed(2)}</td>
                <td className="border px-4 py-2">
                  <select
                    className="border rounded p-1"
                    value={ratings[store.id] || 0}
                    onChange={e => handleRatingChange(store.id, Number(e.target.value))}
                  >
                    <option value={0}>Select</option>
                    {[1,2,3,4,5].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </td>
                <td className="border px-4 py-2">
                  <button
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                    onClick={() => submitRating(store.id)}
                  >
                    Submit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserStores;
