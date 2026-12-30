"use client";

import { useState } from "react";

export default function FormExample() {
  const [formData, setFormData] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  return (
    <section className="mx-auto mt-6 max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold">useState: Form with an empty object</h2>
      <p className="mt-2 text-sm text-gray-600">
        Each input adds or updates a property in the formData object.
      </p>

      <form className="mt-4 space-y-4" onSubmit={(event) => event.preventDefault()}>
        <label className="block">
          <span className="mb-1 block font-medium">Name</span>
          <input
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            name="name"
            value={formData.name ?? ""}
            onChange={handleChange}
            placeholder="Enter your name"
          />
        </label>

        <label className="block">
          <span className="mb-1 block font-medium">Email</span>
          <input
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
            type="email"
            name="email"
            value={formData.email ?? ""}
            onChange={handleChange}
            placeholder="you@example.com"
          />
        </label>
      </form>

      <div className="mt-5">
        <h3 className="font-medium">Current formData:</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-100 p-3 text-sm">
          {JSON.stringify(formData, null, 2)}
        </pre>
      </div>
    </section>
  );
}
