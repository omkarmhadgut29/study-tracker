import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { RoadmapWeek } from "@/models/RoadmapWeek";
import { ScheduleTask } from "@/models/ScheduleTask";
import { DsaProblem } from "@/models/DsaProblem";
import { EngineeringNote } from "@/models/EngineeringNote";
import { SkillCompetency } from "@/models/SkillCompetency";
import { CompanyApplication, StarStory } from "@/models/CareerTracker";
import { fail } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const format = req.nextUrl.searchParams.get("format") ?? "json";

    const [
      roadmapWeeks,
      scheduleTasks,
      dsaProblems,
      engineeringNotes,
      competencies,
      companies,
      starStories,
    ] = await Promise.all([
      RoadmapWeek.find().sort({ weekNumber: 1 }).lean(),
      ScheduleTask.find().sort({ weekNumber: 1, date: 1 }).lean(),
      DsaProblem.find().sort({ solvedDate: -1 }).lean(),
      EngineeringNote.find().sort({ noteType: 1, weekNumber: 1 }).lean(),
      SkillCompetency.find().sort({ priority: 1 }).lean(),
      CompanyApplication.find().sort({ updatedAt: -1 }).lean(),
      StarStory.find().sort({ updatedAt: -1 }).lean(),
    ]);

    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === "markdown") {
      const lines: string[] = [
        `# SDE-2 Prep & Knowledge Vault Backup (${dateStamp})`,
        "",
        `## 1. 12-Week Roadmap (${roadmapWeeks.length} weeks)`,
        ...roadmapWeeks.map(
          (w) =>
            `- **Week ${w.weekNumber}** (${w.phase}) [${w.status}] — ${w.loggedHours}/${w.targetHours}h | DSA: ${w.dsaPatternFocus} | Backend/SD: ${w.backendSystemDesignFocus} | Deliverable: ${w.sundayDeliverable}`
        ),
        "",
        `## 2. DSA Playbook (${dsaProblems.length} problems)`,
        ...dsaProblems.flatMap((p) => [
          `### ${p.problemCode} — ${p.title} (${p.difficulty} | ${p.primaryPattern})`,
          `- **Status:** ${p.solveStatus} | **Complexity:** ${p.timeComplexity} / ${p.spaceComplexity} | **Revision:** ${p.needsRevision ? "Yes" : "No"}`,
          `- **Trigger Signal:** ${p.triggerSignal}`,
          p.mistakesAndPitfalls ? `- **Pitfalls:** ${p.mistakesAndPitfalls}` : "",
          "```" + (p.codeLanguage || "typescript"),
          p.solutionCode,
          "```",
          "",
        ]),
        `## 3. Engineering Vault (${engineeringNotes.length} notes)`,
        ...engineeringNotes.flatMap((n) => [
          `### [${n.noteType}] ${n.title} (${n.stackPillar})`,
          `- **1-Min Summary:** ${n.oneMinuteSummary}`,
          n.tradeOffsAndEdgeCases ? `- **Trade-offs & Edge Cases:** ${n.tradeOffsAndEdgeCases}` : "",
          "",
        ]),
        `## 4. STAR Stories (${starStories.length})`,
        ...starStories.flatMap((s) => [
          `### ${s.title} (${s.theme})`,
          `- **S:** ${s.situation}`,
          `- **T:** ${s.task}`,
          `- **A:** ${s.action}`,
          `- **R:** ${s.resultMetrics}`,
          "",
        ]),
      ];

      return new NextResponse(lines.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": `attachment; filename="sde2-vault-backup-${dateStamp}.md"`,
        },
      });
    }

    const payload = {
      exportedAt: new Date().toISOString(),
      roadmapWeeks,
      scheduleTasks,
      dsaProblems,
      engineeringNotes,
      competencies,
      companies,
      starStories,
    };

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="sde2-vault-backup-${dateStamp}.json"`,
      },
    });
  } catch (error) {
    return fail(error, 500);
  }
}
