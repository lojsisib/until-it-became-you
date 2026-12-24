import { getStore } from "@netlify/blobs";

export default async (request) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  if (!/^[a-f0-9]{32}$/.test(id)) {
    return new Response("Portrait not found", { status: 404 });
  }

  try {
    const store = getStore({ name: "zai-love-portraits", consistency: "strong" });
    const image = await store.get(id, { type: "stream" });
    if (!image) return new Response("Portrait not found", { status: 404 });

    return new Response(image, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    console.error("Portrait read failed", error);
    return new Response("Could not load portrait", { status: 500 });
  }
};

export const config = { path: "/api/portrait" };
