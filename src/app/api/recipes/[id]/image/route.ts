import { NextRequest } from "next/server";
import { cookies } from "next/headers";

const MEALIE_URL = process.env.MEALIE_URL!;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const url = `${MEALIE_URL}/api/media/recipes/${id}/images/min-original.webp`;

  const cookieStore = await cookies();
  const token = cookieStore.get("mealie_token")?.value || process.env.MEALIE_TOKEN;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    return new Response(null, { status: 404 });
  }

  const body = res.body;
  const contentType = res.headers.get("content-type") || "image/webp";

  return new Response(body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600, immutable",
    },
  });
}
