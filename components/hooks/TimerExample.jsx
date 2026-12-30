"use client";

import { useEffect, useState } from "react";

export default function TimerExample() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setSeconds((currentSeconds) => currentSeconds + 1);
    }, 1000);

    // Clean up the interval when this component is removed.
    return () => clearInterval(intervalId);
  }, []);

  return (
    <section className="mx-auto mt-6 max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
      <h2 className="text-xl font-bold">useEffect: Timer</h2>
      <p className="mt-2 text-gray-600">
        The effect starts a timer when this component appears.
      </p>
      <p className="my-5 text-3xl font-semibold tabular-nums" aria-live="polite">
        {seconds} seconds
      </p>
      <p className="text-sm text-gray-500">
        The cleanup function stops the timer when the component is removed.
      </p>
    </section>
  );
}
