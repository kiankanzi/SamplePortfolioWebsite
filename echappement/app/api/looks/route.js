import { getLooks } from "@/services/catalog";

// The catalogue's appearances, fetched by the design tool when it suggests similar watches.
export async function GET() {
  return Response.json(await getLooks());
}
