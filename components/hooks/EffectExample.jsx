"use client";

import { useEffect, useState } from "react";

export default function EffectExample() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `Count: ${count}`;
  }, [count]);

  return (
    <section className="mx-auto mt-6 max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
      <h2 className="text-xl font-bold">useEffect: Update the page title</h2>
      <p className="mt-2 text-gray-600">
        When the count changes, the effect updates the browser tab title.
      </p>
      <p className="my-5 text-3xl font-semibold tabular-nums">{count}</p>
      <button
        className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-gray-800"
        onClick={() => setCount((currentCount) => currentCount + 1)}
      >
        Increase count
      </button>
    </section>
  );
}
