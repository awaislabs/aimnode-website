"use client";

interface GlobalErrorProps {
  retry: () => void;
}

/**
 * Last-resort boundary for errors in the root layout. Replaces the whole document, so it
 * cannot rely on global styles or providers. Keep it dependency-free.
 */
export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <main>
          <h1>Something went wrong</h1>
          <p>Please try again in a moment.</p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
