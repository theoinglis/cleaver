import { NextRequest, NextResponse } from "next/server";

const SPOONACULAR_KEY = process.env.SPOONACULAR_API_KEY;

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");
  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }
  if (!SPOONACULAR_KEY) {
    return NextResponse.json({ error: "Spoonacular API key not configured" }, { status: 500 });
  }

  const url = `https://api.spoonacular.com/recipes/complexSearch?query=${encodeURIComponent(query)}&number=1&apiKey=${SPOONACULAR_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    return NextResponse.json({ error: "Spoonacular request failed" }, { status: 502 });
  }

  const data = await res.json();
  const results = data.results || [];
  if (results.length === 0) {
    return NextResponse.json({ imageUrl: null });
  }

  // Get a larger image by replacing size in URL
  const image = results[0].image?.replace("312x231", "636x393") || results[0].image;
  return NextResponse.json({
    imageUrl: image,
    title: results[0].title,
  });
}
