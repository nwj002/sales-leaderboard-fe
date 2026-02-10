"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [data, setData] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    agentName: "",
    amount: "",
    numberOfSales: ""
  });

  // IMPORTANT: make sure this matches your actual Render backend URL
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchLeaderboard = async () => {
    try {
      if (!API_URL) {
        console.error("NEXT_PUBLIC_API_URL is not defined");
        return;
      }

      setLoading(true);

      const res = await fetch(`${API_URL}/api/leaderboard`, {
        cache: "no-store"
      });

      if (!res.ok) {
        throw new Error("Failed to fetch leaderboard");
      }

      const result = await res.json();
      setData(result?.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const totalSales =
    data.reduce((acc, item) => acc + (item.totalDeals || 0), 0);

  const totalAmount =
    data.reduce((acc, item) => acc + (item.totalAmount || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!API_URL) {
        alert("API URL not configured");
        return;
      }

      const res = await fetch(`${API_URL}/api/sales`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          agentName: formData.agentName,
          amount: Number(formData.amount),
          numberOfSales: Number(formData.numberOfSales)
        })
      });

      if (!res.ok) {
        throw new Error("Failed to add sale");
      }

      // Clear form
      setFormData({
        agentName: "",
        amount: "",
        numberOfSales: ""
      });

      setModalOpen(false);

      // Refresh leaderboard
      await fetchLeaderboard();

    } catch (error) {
      console.error("Submit error:", error);
      alert("Failed to submit sale");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-10">
      <div className="w-full max-w-xl">
        <div className="bg-white text-black rounded-xl shadow-lg p-6">

          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              📊 Today's Leaderboard
            </h2>

            <button
              onClick={() => setModalOpen(true)}
              className="bg-[#1e40af] text-white px-4 py-1 rounded hover:bg-[#1d4ed8] transition"
            >
              + Add Sales
            </button>
          </div>

          <div className="text-sm text-gray-700 mb-4">
            Total Sales: {totalSales} | Total Amount: Rs. {totalAmount}
          </div>

          {loading ? (
            <div className="text-gray-500 text-sm">Loading...</div>
          ) : data.length === 0 ? (
            <div className="text-gray-500 text-sm">
              No sales recorded yet.
            </div>
          ) : (
            data.map((agent) => (
              <div
                key={agent._id || agent.rank}
                className="bg-gradient-to-r from-blue-600 to-blue-500 text-white p-4 rounded-lg mb-3 shadow"
              >
                <div className="font-semibold">
                  #{agent.rank} {agent.agentName}
                </div>

                <div className="text-sm mt-1 opacity-90">
                  📄 {agent.totalDeals} sales | 💰 Rs. {agent.totalAmount}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white text-black rounded-xl p-6 w-96 shadow-xl relative">

            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-2 right-3 text-gray-600 text-lg"
            >
              ✕
            </button>

            <h3 className="text-lg font-bold mb-4">
              Add Sales
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3">

              <input
                type="text"
                placeholder="Agent Name"
                className="w-full border border-gray-300 p-2 rounded"
                value={formData.agentName}
                onChange={(e) =>
                  setFormData({ ...formData, agentName: e.target.value })
                }
                required
              />

              <input
                type="number"
                placeholder="Amount"
                className="w-full border border-gray-300 p-2 rounded"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                required
              />

              <input
                type="number"
                placeholder="Number of Sales"
                className="w-full border border-gray-300 p-2 rounded"
                value={formData.numberOfSales}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    numberOfSales: e.target.value
                  })
                }
                required
              />

              <button className="w-full bg-[#1e40af] text-white py-2 rounded hover:bg-[#1d4ed8] transition">
                Submit
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
