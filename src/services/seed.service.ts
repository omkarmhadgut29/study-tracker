import { connectDB } from "@/lib/db/mongoose";
import { RoadmapWeek, type RoadmapPhase, type RoadmapStatus } from "@/models/RoadmapWeek";
import { ScheduleTask } from "@/models/ScheduleTask";
import { DsaProblem } from "@/models/DsaProblem";
import { EngineeringNote } from "@/models/EngineeringNote";
import { SkillCompetency } from "@/models/SkillCompetency";
import { CompanyApplication, StarStory } from "@/models/CareerTracker";

export interface SeedResult {
  roadmapWeeksUpserted: number;
  scheduleTasksInserted: number;
  dsaProblemsUpserted: number;
  competenciesUpserted: number;
  engineeringNotesInserted: number;
  starStoriesInserted: number;
  companiesInserted: number;
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export async function seedStarterData(): Promise<SeedResult> {
  await connectDB();

  const week1Start = new Date("2026-12-10T00:00:00.000Z");

  const roadmapData: Array<{
    weekNumber: number;
    phase: RoadmapPhase;
    dsaPatternFocus: string;
    backendSystemDesignFocus: string;
    sundayDeliverable: string;
    targetHours: number;
    loggedHours: number;
    status: RoadmapStatus;
  }> = [
    {
      weekNumber: 1,
      phase: "Phase 1: Foundations",
      dsaPatternFocus: "Arrays, Hashing, Two Pointers, Sliding Window",
      backendSystemDesignFocus: "SOLID Principles, TS Generics & Resume Audit",
      sundayDeliverable: "Parking Lot / Tic-Tac-Toe LLD (TS)",
      targetHours: 17.5,
      loggedHours: 1.0,
      status: "In Progress",
    },
    {
      weekNumber: 2,
      phase: "Phase 1: Foundations",
      dsaPatternFocus: "Binary Search, Monotonic Stack, Linked Lists",
      backendSystemDesignFocus: "SQL Server/MySQL B-Trees, ACID, Isolation, EXPLAIN",
      sundayDeliverable: "Splitwise LLD Build (Runnable + Tests)",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 3,
      phase: "Phase 1: Foundations",
      dsaPatternFocus: "Trees, BST, Recursion & Backtracking",
      backendSystemDesignFocus: "Node.js Event Loop, Streams, Redis Patterns & Lua",
      sundayDeliverable: "In-Memory Rate Limiter LLD",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 4,
      phase: "Phase 1: Foundations",
      dsaPatternFocus: "Heaps (Priority Queues) & Intervals",
      backendSystemDesignFocus: "RabbitMQ Exchanges, DLX, Prefetch & Idempotency",
      sundayDeliverable: "2-Hr Timed OA Checkpoint + GitHub Polish",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 5,
      phase: "Phase 2: Scale & HLD",
      dsaPatternFocus: "Graphs (BFS, DFS, Topo Sort, Dijkstra)",
      backendSystemDesignFocus: "HLD: Load Balancers, Consistent Hashing, Sharding",
      sundayDeliverable: "HLD Case Study: URL Shortener + Analytics",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 6,
      phase: "Phase 2: Scale & HLD",
      dsaPatternFocus: "Dynamic Programming (Top 5 High-ROI Patterns)",
      backendSystemDesignFocus: "HLD: Distributed Notification Engine (MQ + Redis)",
      sundayDeliverable: "Flagship NestJS+Redis+RabbitMQ PoC",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 7,
      phase: "Phase 2: Scale & HLD",
      dsaPatternFocus: "Tries, Union-Find & Pattern Revision",
      backendSystemDesignFocus: "Start Tier-2 Product & Series B/C Applications",
      sundayDeliverable: "60-Min Peer Mock Interview (DSA + LLD)",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 8,
      phase: "Phase 2: Scale & HLD",
      dsaPatternFocus: "Miss-Log Re-Solving (Weeks 1–7 Blind)",
      backendSystemDesignFocus: "HLD: BookMyShow Locking & Real-Time Leaderboard",
      sundayDeliverable: "Cab Booking / Ride Matching LLD",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 9,
      phase: "Phase 3: Closing",
      dsaPatternFocus: "Company-Tagged DSA Problems",
      backendSystemDesignFocus: "Frontend Arch: React Perf, Next.js SSR, Web Vitals",
      sundayDeliverable: "2 Mock Interviews (1 DSA + 1 HLD)",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 10,
      phase: "Phase 3: Closing",
      dsaPatternFocus: "Timed 45-Min Drills (2 Mediums + Narration)",
      backendSystemDesignFocus: "Behavioral STAR Stories (4 Production Scenarios)",
      sundayDeliverable: "Tier-1 Product Referrals & Outreach",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 11,
      phase: "Phase 3: Closing",
      dsaPatternFocus: "Light Revision (Trees, Graphs, Sliding Window)",
      backendSystemDesignFocus: "Active Interview Loops & Gap Patching",
      sundayDeliverable: "Weak-Spot Drill & Round Retrospectives",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
    {
      weekNumber: 12,
      phase: "Phase 3: Closing",
      dsaPatternFocus: "Maintenance Warmups Only",
      backendSystemDesignFocus: "Offer Negotiation (Anchor ₹15–18 LPA) & Notice",
      sundayDeliverable: "Final Offer Sign-Off (₹13–15+ LPA)",
      targetHours: 17.5,
      loggedHours: 0,
      status: "Not Started",
    },
  ];

  let roadmapWeeksUpserted = 0;
  for (const w of roadmapData) {
    const startDate = addDays(week1Start, (w.weekNumber - 1) * 7);
    const endDate = addDays(startDate, 6);
    const res = await RoadmapWeek.updateOne(
      { weekNumber: w.weekNumber },
      {
        $setOnInsert: {
          ...w,
          startDate,
          endDate,
          retrospective: {
            topWins: [],
            blockers: "",
            revisionCarryOver: "",
          },
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) roadmapWeeksUpserted++;
  }

  let scheduleTasksInserted = 0;
  const existingWeek1Schedule = await ScheduleTask.countDocuments({ weekNumber: 1 });
  if (existingWeek1Schedule === 0) {
    const week1Schedule = [
      {
        weekNumber: 1,
        date: new Date("2026-12-10T00:00:00.000Z"),
        dayName: "Thursday",
        timeWindow: "07:00 – 08:00 AM",
        category: "DSA",
        plannedHours: 1,
        actualHours: 1,
        exactTopic: "Arrays & Hashing (Core Invariants)",
        actionItems:
          "1. Two Sum (LC 1)\n2. Group Anagrams (LC 49)\n3. Top K Frequent Elements (LC 347) — Time-box 35m max",
        status: "Completed",
        notes: "Completed LC 1 & LC 49 optimally. LC 347 needed hint on bucket sort — queued for Sunday re-solve.",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-10T00:00:00.000Z"),
        dayName: "Thursday",
        timeWindow: "Office Downtime (1.5h)",
        category: "Resume & Career",
        plannedHours: 1.5,
        actualHours: 0,
        exactTopic: "Resume Audit & Impact Metric Rewrite",
        actionItems:
          "Rewrite NestJS, Redis & RabbitMQ bullets using Action + Context + Metric (e.g., p95 latency reduction, throughput). Target SDE-2 keywords.",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-11T00:00:00.000Z"),
        dayName: "Friday",
        timeWindow: "07:00 – 08:00 AM",
        category: "DSA",
        plannedHours: 1,
        actualHours: 0,
        exactTopic: "Prefix Sums & Array Products",
        actionItems:
          "1. Product of Array Except Self (LC 238)\n2. Longest Consecutive Sequence (LC 128) — Focus on O(n) hash set lookup",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-11T00:00:00.000Z"),
        dayName: "Friday",
        timeWindow: "Office Downtime (1.5h)",
        category: "LLD / Machine Coding",
        plannedHours: 1.5,
        actualHours: 0,
        exactTopic: "SOLID Principles in TypeScript",
        actionItems:
          "Review SRP, OCP, LSP, ISP, DIP with real NestJS service/provider examples. Refactor tight coupling into interfaces.",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-12T00:00:00.000Z"),
        dayName: "Saturday",
        timeWindow: "07:00 – 08:00 AM",
        category: "DSA",
        plannedHours: 1,
        actualHours: 0,
        exactTopic: "Two Pointers Pattern",
        actionItems:
          "1. Valid Palindrome (LC 125)\n2. Two Sum II (LC 167)\n3. 3Sum (LC 15) — Practice duplicate skipping cleanly",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-12T00:00:00.000Z"),
        dayName: "Saturday",
        timeWindow: "Office Downtime (1.0h)",
        category: "LLD / Machine Coding",
        plannedHours: 1,
        actualHours: 0,
        exactTopic: "Design Patterns Prep (Strategy & Factory)",
        actionItems:
          "Write clean TypeScript templates for Strategy Pattern (pricing/discount rules) and Factory Pattern (notification/payment dispatch).",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-13T00:00:00.000Z"),
        dayName: "Sunday",
        timeWindow: "09:30 – 12:00 PM",
        category: "LLD / Machine Coding",
        plannedHours: 2.5,
        actualHours: 0,
        exactTopic: "Machine Coding Build: Parking Lot System",
        actionItems:
          "90-min strict timer: Multi-floor Parking Lot in TypeScript (Vehicle types, Spot allocation Strategy, Ticket generation, Fee calculation). 60-min refactor + edge cases.",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-13T00:00:00.000Z"),
        dayName: "Sunday",
        timeWindow: "02:30 – 04:30 PM",
        category: "Mock / Contest",
        plannedHours: 2,
        actualHours: 0,
        exactTopic: "Timed Contest + Miss-Log Re-Solve",
        actionItems:
          "Give LeetCode Weekly Contest (or 90-min 3-problem virtual set). Log every missed pattern into DSA Vault.",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-13T00:00:00.000Z"),
        dayName: "Sunday",
        timeWindow: "06:00 – 07:30 PM",
        category: "Resume & Career",
        plannedHours: 1.5,
        actualHours: 0,
        exactTopic: "GitHub Repo Polish & Target Company List",
        actionItems:
          "Push Parking Lot LLD to GitHub with UML/class diagram in README. Shortlist 25 target product companies (₹13–18 LPA band).",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-14T00:00:00.000Z"),
        dayName: "Monday",
        timeWindow: "07:00 – 08:00 AM",
        category: "DSA",
        plannedHours: 1,
        actualHours: 0,
        exactTopic: "Two Pointers (Harder Applications)",
        actionItems:
          "1. Container With Most Water (LC 11)\n2. Trapping Rain Water (LC 42) — Compare prefix-max vs O(1) two-pointer",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-14T00:00:00.000Z"),
        dayName: "Monday",
        timeWindow: "Office Downtime (1.5h)",
        category: "Core Stack",
        plannedHours: 1.5,
        actualHours: 0,
        exactTopic: "TypeScript Advanced Types & NestJS DI Internals",
        actionItems:
          "Study Utility Types (Pick, Omit, Record, Conditional Types), Custom Decorators, Interceptors, and Request Lifecycle in NestJS.",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-15T00:00:00.000Z"),
        dayName: "Tuesday",
        timeWindow: "07:00 – 08:00 AM",
        category: "DSA",
        plannedHours: 1,
        actualHours: 0,
        exactTopic: "Sliding Window (Fixed & Dynamic)",
        actionItems:
          "1. Best Time to Buy & Sell Stock (LC 121)\n2. Longest Substring Without Repeating Characters (LC 3)",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-15T00:00:00.000Z"),
        dayName: "Tuesday",
        timeWindow: "Office Downtime (1.5h)",
        category: "LLD / Machine Coding",
        plannedHours: 1.5,
        actualHours: 0,
        exactTopic: "Observer & State Design Patterns in TS",
        actionItems:
          "Implement Observer Pattern (event-driven order updates) and State Pattern (order lifecycle: CREATED -> PAID -> SHIPPED).",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-16T00:00:00.000Z"),
        dayName: "Wednesday",
        timeWindow: "07:00 – 08:00 AM",
        category: "DSA",
        plannedHours: 1,
        actualHours: 0,
        exactTopic: "Sliding Window (Frequency Map Mastery)",
        actionItems:
          "1. Longest Repeating Character Replacement (LC 424)\n2. Permutation in String (LC 567) — Re-solve any Week 1 miss-log item",
        status: "Pending",
        notes: "",
      },
      {
        weekNumber: 1,
        date: new Date("2026-12-16T00:00:00.000Z"),
        dayName: "Wednesday",
        timeWindow: "Office Downtime (1.5h)",
        category: "Revision & Review",
        plannedHours: 1.5,
        actualHours: 0,
        exactTopic: "Week 1 Retrospective & Week 2 Prep",
        actionItems:
          "Review all 13 Week-1 DSA problems without code. Verify resume PDF is finalized before Week 2 SQL deep dive.",
        status: "Pending",
        notes: "",
      },
    ];

    const inserted = await ScheduleTask.insertMany(week1Schedule);
    scheduleTasksInserted = inserted.length;
  }

  const dsaSeed = [
    {
      problemCode: "LC 1",
      title: "Two Sum",
      problemUrl: "https://leetcode.com/problems/two-sum/",
      weekNumber: 1,
      solvedDate: new Date("2026-12-10T00:00:00.000Z"),
      timeSlot: "07:00 AM",
      primaryPattern: "Arrays & Hashing",
      subTags: ["Hash Map", "Complement Lookup"],
      difficulty: "Easy" as const,
      solveStatus: "Yes (Optimal)" as const,
      timeTakenMinutes: 12,
      hoursSpent: 0.3,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      problemSummary:
        "Given an unsorted integer array `nums` and `target`, return indices of the two numbers that add up to `target`. Exactly one valid answer exists; cannot reuse the same index.",
      bruteForceIdea:
        "Nested loop checking every pair `(i, j)` for `nums[i] + nums[j] === target`. Wastes O(n) per element scanning for the complement.",
      triggerSignal:
        "Unsorted pair-sum query asking for indices -> trade O(n) space with a HashMap storing `value -> index` for O(1) complement lookup.",
      optimalMethodSteps:
        "1. Initialize `seen = new Map<number, number>()`.\n2. Iterate `i` from `0` to `nums.length - 1`.\n3. Compute `complement = target - nums[i]`.\n4. If `seen.has(complement)`, return `[seen.get(complement)!, i]`.\n5. Otherwise store `seen.set(nums[i], i)`.",
      solutionCode: `export function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    const matchIndex = seen.get(complement);
    if (matchIndex !== undefined) {
      return [matchIndex, i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
      codeLanguage: "typescript",
      mistakesAndPitfalls:
        "Check `matchIndex !== undefined` instead of `if (matchIndex)` because index `0` is falsy in JS/TS!",
      followUpVariations:
        "Two Sum II (sorted array -> O(1) space Two Pointers), 3Sum (sort + fix one + Two Pointers).",
      needsRevision: false,
      revisionCount: 0,
    },
    {
      problemCode: "LC 49",
      title: "Group Anagrams",
      problemUrl: "https://leetcode.com/problems/group-anagrams/",
      weekNumber: 1,
      solvedDate: new Date("2026-12-10T00:00:00.000Z"),
      timeSlot: "07:20 AM",
      primaryPattern: "Arrays & Hashing",
      subTags: ["Frequency Key", "Hash Map", "Strings"],
      difficulty: "Medium" as const,
      solveStatus: "Yes (Optimal)" as const,
      timeTakenMinutes: 22,
      hoursSpent: 0.4,
      timeComplexity: "O(N * K)",
      spaceComplexity: "O(N * K)",
      problemSummary:
        "Group an array of lowercase strings into subarrays where each group contains anagrams of each other.",
      bruteForceIdea:
        "Sort each string (`O(K log K)`) and use the sorted string as the HashMap key. Total `O(N * K log K)`.",
      triggerSignal:
        "Fixed lowercase alphabet (`a-z`, 26 chars) + anagram equivalence -> build a 26-char frequency count tuple key in `O(K)` instead of sorting.",
      optimalMethodSteps:
        "1. Create `groups = new Map<string, string[]>()`.\n2. For each word, create `counts = new Array(26).fill(0)`.\n3. Increment `counts[charCode - 97]`.\n4. Join with `#` delimiter (`counts.join('#')`) so counts like `[1, 11]` vs `[11, 1]` never collide.\n5. Push word into `groups.get(key)`.",
      solutionCode: `export function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>();

  for (const str of strs) {
    const counts = new Array<number>(26).fill(0);
    for (let i = 0; i < str.length; i++) {
      counts[str.charCodeAt(i) - 97]++;
    }
    const key = counts.join("#");
    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(str);
    } else {
      groups.set(key, [str]);
    }
  }

  return Array.from(groups.values());
}`,
      codeLanguage: "typescript",
      mistakesAndPitfalls:
        "CRITICAL: `counts.join('')` without a `#` delimiter causes collisions! E.g. `[1, 11]` and `[11, 1]` both produce `'111'`. Always use `counts.join('#')`.",
      followUpVariations:
        "Valid Anagram (LC 242), Find All Anagrams in a String (LC 438 - Sliding Window).",
      needsRevision: false,
      revisionCount: 0,
    },
    {
      problemCode: "LC 347",
      title: "Top K Frequent Elements",
      problemUrl: "https://leetcode.com/problems/top-k-frequent-elements/",
      weekNumber: 1,
      solvedDate: new Date("2026-12-10T00:00:00.000Z"),
      timeSlot: "07:45 AM",
      primaryPattern: "Arrays & Hashing",
      subTags: ["Bucket Sort", "Heap", "Frequency Map"],
      difficulty: "Medium" as const,
      solveStatus: "Needed Hint" as const,
      timeTakenMinutes: 35,
      hoursSpent: 0.3,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      problemSummary:
        "Return the `k` most frequent elements from an integer array `nums` in better than `O(n log n)` time.",
      bruteForceIdea:
        "Count frequencies in a HashMap, then sort entries by frequency descending (`O(n log n)`), or maintain a Min-Heap of size `k` (`O(n log k)`).",
      triggerSignal:
        "Frequency of any element is bounded by `1 <= freq <= nums.length` -> Bucket Sort where array index = frequency achieves true `O(n)` time!",
      optimalMethodSteps:
        "1. Build `freqMap: Map<number, number>`.\n2. Create `buckets: number[][]` of length `nums.length + 1`.\n3. For each `[num, freq]` in `freqMap`, push `num` into `buckets[freq]`.\n4. Walk `buckets` from `nums.length` down to `1`, collecting elements until `result.length === k`.",
      solutionCode: `export function topKFrequent(nums: number[], k: number): number[] {
  const freqMap = new Map<number, number>();
  for (const num of nums) {
    freqMap.set(num, (freqMap.get(num) ?? 0) + 1);
  }

  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [num, freq] of freqMap.entries()) {
    buckets[freq].push(num);
  }

  const result: number[] = [];
  for (let freq = buckets.length - 1; freq >= 1 && result.length < k; freq--) {
    for (const num of buckets[freq]) {
      result.push(num);
      if (result.length === k) break;
    }
  }

  return result;
}`,
      codeLanguage: "typescript",
      mistakesAndPitfalls:
        "Remember `buckets` needs length `nums.length + 1` (not `nums.length`) because an array of all identical elements has `freq === nums.length`. Also break early inside the inner loop once `result.length === k`.",
      followUpVariations:
        "Top K Frequent Words (LC 692 - tie-break lexicographically), Kth Largest Element (LC 215 - Quickselect).",
      needsRevision: true,
      nextRevisionDate: new Date("2026-12-13T00:00:00.000Z"),
      revisionCount: 0,
    },
  ];

  let dsaProblemsUpserted = 0;
  for (const p of dsaSeed) {
    const res = await DsaProblem.updateOne(
      { problemCode: p.problemCode },
      { $setOnInsert: p },
      { upsert: true }
    );
    if (res.upsertedCount > 0) dsaProblemsUpserted++;
  }

  const competencySeed = [
    {
      pillarName: "DSA: Arrays, Hashing, Two Pointers, Sliding Window",
      currentLevel: 2,
      targetLevel: 5,
      priority: "P0 - Critical" as const,
      keyBenchmark: "Solve 2 Mediums in 45 mins with optimal O(n) complexity",
      actionStatus: "Week 1 Active",
    },
    {
      pillarName: "DSA: Trees, Graphs, Heaps & Core DP",
      currentLevel: 2,
      targetLevel: 4,
      priority: "P0 - Critical" as const,
      keyBenchmark: "Identify BFS/DFS/Topo/Knapsack invariant within 10 mins",
      actionStatus: "Starts Week 3",
    },
    {
      pillarName: "LLD & Machine Coding (TypeScript OOP + SOLID)",
      currentLevel: 3,
      targetLevel: 5,
      priority: "P0 - Critical" as const,
      keyBenchmark: "Build clean, extensible multi-class app in 90 mins",
      actionStatus: "Week 1 Active",
    },
    {
      pillarName: "HLD & Distributed Systems (Caching, Queues, Sharding)",
      currentLevel: 2,
      targetLevel: 4,
      priority: "P1 - High" as const,
      keyBenchmark: "Defend trade-offs (Redis vs Memcached, RabbitMQ vs Kafka)",
      actionStatus: "Starts Week 5",
    },
    {
      pillarName: "SQL Internals (Indexing, Transactions, Deadlocks, EXPLAIN)",
      currentLevel: 3,
      targetLevel: 5,
      priority: "P1 - High" as const,
      keyBenchmark: "Optimize slow queries & explain isolation levels clearly",
      actionStatus: "Starts Week 2",
    },
    {
      pillarName: "Node.js & NestJS Internals (Event Loop, Streams, DI)",
      currentLevel: 3,
      targetLevel: 5,
      priority: "P1 - High" as const,
      keyBenchmark: "Explain libuv phases, memory leaks, backpressure & guards",
      actionStatus: "Starts Week 1",
    },
    {
      pillarName: "Frontend Architecture (React Perf, Next.js SSR, State)",
      currentLevel: 3,
      targetLevel: 4,
      priority: "P2 - Medium" as const,
      keyBenchmark: "Prevent unnecessary re-renders, explain SSR vs CSR vs ISR",
      actionStatus: "Starts Week 9",
    },
    {
      pillarName: "Behavioral & STAR Ownership Stories",
      currentLevel: 2,
      targetLevel: 5,
      priority: "P1 - High" as const,
      keyBenchmark: "4 crisp stories with metrics for Hiring Manager round",
      actionStatus: "Starts Week 10",
    },
  ];

  let competenciesUpserted = 0;
  for (const c of competencySeed) {
    const res = await SkillCompetency.updateOne(
      { pillarName: c.pillarName },
      { $setOnInsert: { ...c, lastAuditedAt: new Date() } },
      { upsert: true }
    );
    if (res.upsertedCount > 0) competenciesUpserted++;
  }

  let engineeringNotesInserted = 0;
  const existingEngCount = await EngineeringNote.countDocuments();
  if (existingEngCount === 0) {
    const engNotes = await EngineeringNote.insertMany([
      {
        noteType: "LLD",
        weekNumber: 1,
        title: "Multi-Floor Parking Lot System",
        stackPillar: "TypeScript OOP",
        githubRepoUrl: "",
        oneMinuteSummary:
          "Extensible multi-floor parking lot using Strategy Pattern for spot allocation & fee calculation, Factory/Registry for vehicle-to-spot compatibility, and mutex/atomic reservation to prevent double-booking.",
        requirementsOrScale:
          "FR: Multiple floors, compact/large/EV spots, entry/exit gates, ticket generation, hourly/flat fee strategies.\nNFR: Thread-safe spot allocation, extensible for new vehicle types without modifying core service (OCP).",
        architectureAndPatterns:
          "Entities: ParkingLot (Singleton/Facade), Floor, ParkingSpot, Vehicle, Ticket.\nPatterns: Strategy (SpotAllocationStrategy, PricingStrategy), Factory (VehicleFactory).",
        tradeOffsAndEdgeCases:
          "Handle full floor fallback, EV charging surcharge, lost ticket flat penalty, and concurrent entry gate race conditions using per-floor locks or atomic DB/Redis compare-and-set.",
        codeOrDiagramSnippet: `export interface PricingStrategy {
  calculateFee(ticket: Ticket, exitTime: Date): number;
}

export interface SpotAllocationStrategy {
  findSpot(floors: ParkingFloor[], vehicleType: VehicleType): ParkingSpot | null;
}`,
        interviewQaCheck: [
          {
            question: "How do you support a new vehicle type (e.g., Autonomous Pod) without breaking existing code?",
            answer: "Use a VehicleType-to-SpotSize compatibility map and PricingStrategy registry so adding a new type only requires configuration/new strategy class (Open/Closed Principle).",
          },
          {
            question: "How do you prevent two entry gates from assigning the same spot simultaneously?",
            answer: "In single-process TS, synchronous event loop check-and-mark is atomic; in distributed backend, use optimistic locking (version column) or Redis Lua SETNX.",
          },
        ],
        needsRevision: false,
      },
      {
        noteType: "CORE_STACK",
        weekNumber: 1,
        title: "NestJS Request Lifecycle & DI Container Internals",
        stackPillar: "Node.js & NestJS",
        githubRepoUrl: "",
        oneMinuteSummary:
          "NestJS executes incoming requests through a deterministic pipeline: Middleware -> Guards -> Interceptors (pre) -> Pipes -> Controller/Handler -> Interceptors (post) -> Exception Filters.",
        requirementsOrScale:
          "Core concepts: IoC container resolution, Singleton vs Request-scoped providers, RxJS observable wrapping in Interceptors.",
        architectureAndPatterns:
          "Use Guards for AuthN/AuthZ (have ExecutionContext), Pipes for Zod/DTO validation & transformation, and Interceptors for logging, caching, and response shaping.",
        tradeOffsAndEdgeCases:
          "Avoid Request-scoped providers (`Scope.REQUEST`) on hot paths because they bubble up and re-instantiate the entire dependency tree per HTTP request, hurting p95 latency.",
        codeOrDiagramSnippet: `// Execution order:
// Incoming Request
//  -> Global/Module Middleware
//  -> Guards (canActivate)
//  -> Interceptors (before)
//  -> Pipes (transform/validate)
//  -> Route Handler
//  -> Interceptors (after RxJS tap/map)
//  -> Exception Filters (if error thrown)`,
        interviewQaCheck: [
          {
            question: "Why choose a Guard over Middleware for JWT role checks?",
            answer: "Guards receive ExecutionContext, giving access to the target controller/handler metadata via Reflector (e.g., @Roles('ADMIN')), whereas Middleware only sees raw req/res.",
          },
        ],
        needsRevision: true,
      },
    ]);
    engineeringNotesInserted = engNotes.length;
  }

  let starStoriesInserted = 0;
  if ((await StarStory.countDocuments()) === 0) {
    const stories = await StarStory.insertMany([
      {
        title: "Cut API p95 Latency by 62% with Redis Read-Through & SQL Indexing",
        theme: "Architecture",
        situation:
          "During peak traffic on a NestJS + SQL Server service, dashboard endpoints hit 1.8s p95 latency and caused connection pool exhaustion.",
        task: "Diagnose the bottleneck and bring p95 under 300ms without introducing stale financial data.",
        action:
          "Ran SQL EXPLAIN plans to replace a full table scan with a covering composite index, and added a Redis cache-aside layer with event-driven invalidation on writes via RabbitMQ.",
        resultMetrics:
          "Reduced p95 latency from 1,800ms to 240ms (-86%) and cut SQL Server CPU utilization by 55%.",
        tags: ["NestJS", "Redis", "SQL Server", "Performance"],
      },
    ]);
    starStoriesInserted = stories.length;
  }

  let companiesInserted = 0;
  if ((await CompanyApplication.countDocuments()) === 0) {
    const companies = await CompanyApplication.insertMany([
      {
        companyName: "Razorpay",
        tierOrCtcBand: "Tier-1 | ₹16–22 LPA",
        roleTitle: "SDE-2 Full Stack",
        appliedDate: new Date("2026-12-10T00:00:00.000Z"),
        channel: "Referral",
        currentStage: "Shortlisted",
        feedbackAndNextStep: "Reach out to referral contact after Week 4 OA checkpoint.",
      },
      {
        companyName: "Postman",
        tierOrCtcBand: "Tier-1 | ₹18–24 LPA",
        roleTitle: "Software Engineer II",
        appliedDate: new Date("2026-12-10T00:00:00.000Z"),
        channel: "LinkedIn",
        currentStage: "Shortlisted",
        feedbackAndNextStep: "Target after Flagship NestJS+Redis+RabbitMQ PoC in Week 6.",
      },
    ]);
    companiesInserted = companies.length;
  }

  return {
    roadmapWeeksUpserted,
    scheduleTasksInserted,
    dsaProblemsUpserted,
    competenciesUpserted,
    engineeringNotesInserted,
    starStoriesInserted,
    companiesInserted,
  };
}
