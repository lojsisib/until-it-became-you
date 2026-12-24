import { getStore } from "@netlify/blobs";

export default async (request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const form = await request.formData();
    const image = form.get("photo");
    if (!(image instanceof File) || !image.type.startsWith("image/")) {
      return Response.json({ error: "Please upload an image." }, { status: 400 });
    }
    if (image.size > 3_000_000) {
      return Response.json({ error: "Image is too large. Please choose a smaller photo." }, { status: 413 });
    }

    const id = crypto.randomUUID().replaceAll("-", "");
    const store = getStore({ name: "zai-love-portraits", consistency: "strong" });
    await store.set(id, image, {
      metadata: { contentType: "image/jpeg", createdAt: new Date().toISOString() }
    });

    return Response.json({ id, url: `/her.html?id=${id}` });
  } catch (error) {
    console.error("Portrait creation failed", error);
    return Response.json({ error: "Could not save the portrait. Please try again." }, { status: 500 });
  }
};

export const config = { path: "/api/create-portrait" };
