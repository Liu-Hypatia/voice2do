const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="#0A84FF"/>
  <path d="M32 13a9 9 0 0 0-9 9v13a9 9 0 0 0 18 0V22a9 9 0 0 0-9-9Z" fill="white"/>
  <path d="M18 31a2 2 0 0 1 4 0v4a10 10 0 0 0 20 0v-4a2 2 0 1 1 4 0v4a14 14 0 0 1-12 13.86V54a2 2 0 1 1-4 0v-5.14A14 14 0 0 1 18 35v-4Z" fill="white"/>
</svg>`;

export function GET() {
  return new Response(icon, {
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Type": "image/svg+xml"
    }
  });
}
