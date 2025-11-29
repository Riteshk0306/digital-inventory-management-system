let sales = [];

export async function GET() {
  return Response.json({ sales });
}

export async function POST(req) {
  const newSale = await req.json();
  sales.push(newSale);
  return Response.json(newSale);
}
