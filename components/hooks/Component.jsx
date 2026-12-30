"use client";
import { useState } from 'react'

export default function Component() {
  const [count, setCount] = useState(0);
  

  return (
    <div className="mx-auto max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
      <h1 className="text-2xl font-bold">useState: Click Counter</h1>
      <p className="mt-2 text-gray-600">
        The count is state. Updating it makes React render this component again.
      </p>

      <p className="my-6 text-5xl font-semibold tabular-nums" aria-live="polite">
        {count}
      </p>

      <div className="flex justify-center gap-3">
        <button
          className="rounded-lg bg-gray-200 px-4 py-2 font-medium hover:bg-gray-300"
          onClick={() => setCount((currentCount) => currentCount - 1)}
        >
          Decrease
        </button>
        <button
          className="rounded-lg bg-black px-4 py-2 font-medium text-white hover:bg-gray-800"
          onClick={() => setCount((currentCount) => currentCount + 1)}
        >
          Increase
        </button>
        <button
          className="rounded-lg border border-gray-300 px-4 py-2 font-medium hover:bg-gray-50"
          onClick={() => setCount(0)}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
