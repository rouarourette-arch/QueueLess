import React, { useState, useEffect } from "react";
import API from "../../api/axiosInstance";
import { getArrayResponse } from "../../api/responseUtils";
import ServiceCard from "../../components/ServiceCard";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";

const Services = () => {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/services")
      .then((res) => setServices(getArrayResponse(res.data, "services")))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="page-heading text-2xl font-bold">Available Services</h1>
        <input
          type="text"
          placeholder="Search services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-xl px-4 py-2 text-sm w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No services matching your search." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Services;
