import { addInquiry, type InquiryTrack } from "@/db/store";

const VALID_TRACKS = new Set<InquiryTrack>(["follow", "invest", "school", "research"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      track?: string;
      name?: string;
      email?: string;
      organization?: string;
      region?: string;
      notes?: string;
    };

    const track = (body.track ?? "follow").toLowerCase() as InquiryTrack;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const organization = body.organization?.trim().slice(0, 120) ?? "";
    const region = body.region?.trim().slice(0, 100) ?? "";
    const notes = body.notes?.trim().slice(0, 800) ?? "";

    if (!VALID_TRACKS.has(track)) {
      return Response.json({ error: "Select a valid engagement track." }, { status: 400 });
    }
    if (name.length < 2 || name.length > 100) {
      return Response.json({ error: "Please enter your name (2–100 characters)." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email) || email.length > 160) {
      return Response.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    const result = await addInquiry({
      track,
      name,
      email,
      organization,
      region,
      notes,
    });
    return Response.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to log submission";
    return Response.json({ error: message }, { status: 500 });
  }
}
