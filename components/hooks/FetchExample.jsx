"use client";

import { useEffect, useState } from "react";

export default function FetchExample() {
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const controller = new AbortController();

  async function getPost() {
      try {
        const response = await fetch(
          "https://jsonplaceholder.typicode.com/posts/1",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Could not load the post.");
        }

        const data = await response.json();
        setPost(data);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

  useEffect(() => {
    const controller = new AbortController();

    getPost();
    return () => controller.abort();
  }, []);

  return (
    <section className="mx-auto mt-6 max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold">useEffect: Fetch API data</h2>
      <p className="mt-2 text-sm text-gray-600">
        This example loads a sample post when the component appears.
      </p>

      {isLoading && <p className="mt-4">Loading post...</p>}
      {error && <p className="mt-4 text-red-600">Error: {error}</p>}
      {post && (
        <article className="mt-4 rounded-lg bg-gray-100 p-4">
          <h3 className="font-semibold capitalize">{post.title}</h3>
          <p className="mt-2 text-gray-700">{post.body}</p>
        </article>
      )}
    </section>
  );
}
