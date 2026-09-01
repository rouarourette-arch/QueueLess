import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import { useToast } from "../../context/ToastContext";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchReviews = async () => {
    try {
      const res = await API.get("/reviews/my");
      setReviews(getArrayResponse(res.data, "reviews"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await API.delete(`/reviews/${id}`);
      fetchReviews();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete.", "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <h1 className="page-heading text-2xl font-bold">My Reviews</h1>
      {reviews.length === 0 ? (
        <EmptyState message="You haven't left any reviews yet." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((r) => (
            <div key={r.id} className="surface bg-white rounded-xl shadow border border-slate-200 p-5 space-y-2 stagger-item">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800">{r.Service?.name || "Service"}</span>
                <span className="text-amber-500 font-bold">{"★".repeat(r.rating)}</span>
              </div>
              <p className="text-sm text-slate-600">{r.comment}</p>
              <div className="flex justify-between items-center pt-2 text-xs text-slate-400 border-t border-slate-100">
                <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                <button onClick={() => handleDelete(r.id)} className="text-rose-600 font-bold hover:underline">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reviews;
