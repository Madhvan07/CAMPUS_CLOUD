// campuscloud_frontend/src/pages/DepartmentsPage.jsx

import React, { useEffect, useState } from "react";
import { getDepartments } from "../services/api";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDepartments()
      .then(data => setDepartments(data))
      .catch(() => alert("Failed to load departments"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading departments...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Departments</h1>
      {departments.length === 0 ? (
        <div>No departments found.</div>
      ) : (
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">ID</th>
              <th className="py-2 px-4 border-b">Name</th>
              <th className="py-2 px-4 border-b">Description</th>
            </tr>
          </thead>
          <tbody>
            {departments.map(dept => (
              <tr key={dept.id}>
                <td className="py-2 px-4 border-b">{dept.id}</td>
                <td className="py-2 px-4 border-b">{dept.name}</td>
                <td className="py-2 px-4 border-b">{dept.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}