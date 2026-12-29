"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>Service unavailable</h1>
      <p>We could not load this page. Please try again.</p>
      <button onClick={reset}>Try again</button>
    </>
  );
}
