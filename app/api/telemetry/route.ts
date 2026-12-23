import {
  addMilestone,
  getTelemetry,
  type MilestoneCategory,
  type MilestoneStatus,
} from "@/db/store";

const VALID_CATEGORIES = new Set<MilestoneCategory>([
  "PILOT",
  "HARDWARE",
  "RESEARCH",
  "PARTNERSHIP",
]);

const VALID_STATUSES = new Set<MilestoneStatus>(["VERIFIED", "ACTIVE", "NEXT"]);

export async function GET() {
  try {
    const payload = await getTelemetry();
    return Response.json(payload, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load telemetry";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      category?: string;
      status?: string;
      title?: string;
      summary?: string;
      metric?: string;
    };

    const category = (body.category ?? "PILOT").toUpperCase() as MilestoneCategory;
    const status = (body.status ?? "ACTIVE").toUpperCase() as MilestoneStatus;
    const title = body.title?.trim() ?? "";
    const summary = body.summary?.trim() ?? "";
    const metric = body.metric?.trim() ?? "Field update logged";

    if (!VALID_CATEGORIES.has(category)) {
      return Response.json({ error: "Invalid milestone category." }, { status: 400 });
    }
    if (!VALID_STATUSES.has(status)) {
      return Response.json({ error: "Invalid milestone status." }, { status: 400 });
    }
    if (title.length < 4 || title.length > 120) {
      return Response.json(
        { error: "Title must be between 4 and 120 characters." },
        { status: 400 },
      );
    }
    if (summary.length < 10 || summary.length > 420) {
      return Response.json(
        { error: "Summary must be between 10 and 420 characters." },
        { status: 400 },
      );
    }
    if (metric.length > 80) {
      return Response.json(
        { error: "Metric must be 80 characters or fewer." },
        { status: 400 },
      );
    }

    const result = await addMilestone({ category, status, title, summary, metric });
    return Response.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to record milestone";
    return Response.json({ error: message }, { status: 500 });
  }
}
