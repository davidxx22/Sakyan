"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="route-state"><h1>Sakyan couldn’t load</h1>
    <p>Try opening this screen again.</p>
    <button className="primary-action" onClick={reset}>Try again</button>
  </main>;
}
