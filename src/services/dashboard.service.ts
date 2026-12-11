import { connectDB } from "@/lib/db/mongoose";
import { RoadmapWeek, type IRoadmapWeek } from "@/models/RoadmapWeek";
import { DsaProblem } from "@/models/DsaProblem";
import { EngineeringNote } from "@/models/EngineeringNote";
import { ScheduleTask } from "@/models/ScheduleTask";
import type { RoadmapUpdateInput } from "@/lib/validations/roadmap";

export interface DashboardSummary {
  kpis: {
    totalDsaSolved: number;
    difficultyBreakdown: {
      Easy: number;
      Medium: number;
      Hard: number;
    };
    pendingRevisionCount: number;
    pendingEngineeringRevisionCount: number;
    engineeringNotesCount: {
      total: number;
      LLD: number;
      HLD: number;
      CORE_STACK: number;
    };
    totalHoursLogged: number;
    targetTotalHours: number;
    week1CompletionPct: number;
  };
  weeklyHoursChart: Array<{
    week: string;
    weekNumber: number;
    targetHours: number;
    loggedHours: number;
  }>;
  patternCoverage: Array<{
    pattern: string;
    count: number;
  }>;
  roadmapWeeks: Array<Record<string, unknown>>;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  await connectDB();

  const [weeks, dsaStats, patternAgg, engAgg, week1Tasks, dsaHoursAgg] =
    await Promise.all([
      RoadmapWeek.find().sort({ weekNumber: 1 }).lean<IRoadmapWeek[]>(),
      DsaProblem.aggregate<{
        _id: string;
        count: number;
      }>([
        {
          $group: {
            _id: "$difficulty",
            count: { $sum: 1 },
          },
        },
      ]),
      DsaProblem.aggregate<{ _id: string; count: number }>([
        {
          $group: {
            _id: "$primaryPattern",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
      EngineeringNote.aggregate<{ _id: string; count: number }>([
        {
          $group: {
            _id: "$noteType",
            count: { $sum: 1 },
          },
        },
      ]),
      ScheduleTask.find({ weekNumber: 1 }).lean(),
      DsaProblem.aggregate<{ total: number }>([
        { $group: { _id: null, total: { $sum: "$hoursSpent" } } },
      ]),
    ]);

  const [pendingDsaRev, pendingEngRev] = await Promise.all([
    DsaProblem.countDocuments({ needsRevision: true }),
    EngineeringNote.countDocuments({ needsRevision: true }),
  ]);

  const difficultyBreakdown = { Easy: 0, Medium: 0, Hard: 0 };
  let totalDsaSolved = 0;
  for (const row of dsaStats) {
    totalDsaSolved += row.count;
    if (row._id === "Easy" || row._id === "Medium" || row._id === "Hard") {
      difficultyBreakdown[row._id] = row.count;
    }
  }

  const engineeringNotesCount = { total: 0, LLD: 0, HLD: 0, CORE_STACK: 0 };
  for (const row of engAgg) {
    engineeringNotesCount.total += row.count;
    if (row._id === "LLD" || row._id === "HLD" || row._id === "CORE_STACK") {
      engineeringNotesCount[row._id] = row.count;
    }
  }

  const roadmapLoggedSum = weeks.reduce((acc, w) => acc + (w.loggedHours || 0), 0);
  const dsaHoursSum = dsaHoursAgg[0]?.total ?? 0;
  const totalHoursLogged = Number(
    (roadmapLoggedSum > 0 ? roadmapLoggedSum : dsaHoursSum).toFixed(1)
  );
  const targetTotalHours =
    weeks.reduce((acc, w) => acc + (w.targetHours || 17.5), 0) || 210;

  const week1Total = week1Tasks.length;
  const week1Done = week1Tasks.filter((t) => t.status === "Completed").length;
  const week1CompletionPct =
    week1Total > 0 ? Math.round((week1Done / week1Total) * 100) : 0;

  const weeklyHoursChart = weeks.map((w) => ({
    week: `W${w.weekNumber}`,
    weekNumber: w.weekNumber,
    targetHours: w.targetHours,
    loggedHours: w.loggedHours,
  }));

  const patternCoverage = patternAgg.map((p) => ({
    pattern: p._id,
    count: p.count,
  }));

  return {
    kpis: {
      totalDsaSolved,
      difficultyBreakdown,
      pendingRevisionCount: pendingDsaRev,
      pendingEngineeringRevisionCount: pendingEngRev,
      engineeringNotesCount,
      totalHoursLogged,
      targetTotalHours: Number(targetTotalHours.toFixed(1)),
      week1CompletionPct,
    },
    weeklyHoursChart,
    patternCoverage,
    roadmapWeeks: weeks.map((w) => ({ ...w, _id: String(w._id) })),
  };
}

export async function listRoadmapWeeks() {
  await connectDB();
  return RoadmapWeek.find().sort({ weekNumber: 1 }).lean();
}

export async function updateRoadmapWeek(
  weekNumber: number,
  input: RoadmapUpdateInput
) {
  await connectDB();
  const updated = await RoadmapWeek.findOneAndUpdate(
    { weekNumber },
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new Error(`RoadmapWeek ${weekNumber} not found`);
  }
  return updated;
}
