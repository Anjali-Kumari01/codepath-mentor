const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_TIMEOUT_MS = 20000;

function getKey() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === "put_your_gemini_api_key_here") {
    const err = new Error("GEMINI_API_KEY is not configured.");
    err.status = 503;
    throw err;
  }
  return key;
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      const err = new Error("Gemini API request timed out.");
      err.status = 504;
      throw err;
    }
    const err = new Error(`Unable to reach Gemini API (${error.message}).`);
    err.status = 502;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function getAvailableModels() {
  const response = await fetchWithTimeout(`${API_BASE}/models`, {
    headers: {
      "x-goog-api-key": getKey(),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.error?.message || "Unable to list available Gemini models."
    );
    error.status = response.status;
    throw error;
  }

  return (data.models || [])
    .filter((model) =>
      model.supportedGenerationMethods?.includes("generateContent")
    )
    .map((model) => model.name.replace(/^models\//, ""));
}

async function requestModel(model, prompt) {
  const response = await fetchWithTimeout(
    `${API_BASE}/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": getKey(),
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 700,
        },
      }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.error?.message || `Gemini request failed (${response.status}).`
    );
    error.status = response.status;
    throw error;
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    const error = new Error("Gemini returned an empty response.");
    error.status = 502;
    throw error;
  }

  return text;
}

async function callGemini(prompt) {
  const configuredModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  try {
    return await requestModel(configuredModel, prompt);
  } catch (firstError) {
    const retryable = [404, 429, 500, 502, 503, 504].includes(
      firstError.status
    );
    if (!retryable) {
      throw firstError;
    }

    let models = [];
    try {
      models = await getAvailableModels();
    } catch {
      throw firstError;
    }

    const fallbackModels = models
      .filter((model) => model !== configuredModel)
      .filter((model) => /gemini/i.test(model))
      .filter(
        (model) => !/embedding|image|audio|tts|vision|aqa/i.test(model)
      )
      .sort((a, b) => {
        const aFlash = /flash/i.test(a) ? 0 : 1;
        const bFlash = /flash/i.test(b) ? 0 : 1;
        return aFlash - bFlash;
      });

    if (fallbackModels.length === 0) {
      throw firstError;
    }

    let lastError = firstError;

    for (const model of fallbackModels.slice(0, 4)) {
      try {
        return await requestModel(model, prompt);
      } catch (error) {
        lastError = error;
        if (![404, 429, 500, 502, 503, 504].includes(error.status)) {
          throw error;
        }
      }
    }

    throw lastError;
  }
}

const LEVEL_INSTRUCTIONS = {
  1: "Level 1 — Conceptual Nudge: Help the student understand the core idea, pattern, or invariant behind the problem. Do NOT give the algorithm steps or code.",
  2: "Level 2 — Approach: Suggest a concrete strategy or data structure (e.g., hash map, two pointers, monotonic stack, BFS, DP state) and target time/space complexity. Do NOT write code.",
  3: "Level 3 — Algorithm Steps: Break down the clear sequence of steps / high-level pseudocode needed to solve the problem cleanly, including edge cases. Do NOT write complete runnable code.",
  4: "Level 4 — Debug Guidance: Carefully analyze the student's current code in their selected language. Point out the specific bug, unimplemented TODO, edge case, logic flaw, or input/output format issue, and explain how to fix it without giving the complete solution.",
};

// Pattern-matched DSA guidance for offline fallback when Gemini is unavailable
function inferTopicGuidance(problemText) {
  const p = problemText.toLowerCase();

  if (p.includes("two sum") || (p.includes("indices") && p.includes("target"))) {
    return {
      concept: "Instead of checking every pair in O(n^2), think about what value you need to complement the current element: `need = target - nums[i]`.",
      approach: "Use a hash map (`unordered_map` / `HashMap` / `dict`) mapping each seen number to its index so lookups take O(1) average time.",
      steps: "1. Create an empty map `seen` (value -> index).\n2. Loop `i` from 0 to `n - 1`.\n3. Compute `need = target - nums[i]`.\n4. If `need` exists in `seen`, return `[seen[need], i]`.\n5. Otherwise store `seen[nums[i]] = i`.",
    };
  }
  if (p.includes("parentheses") || p.includes("brackets")) {
    return {
      concept: "The most recently opened bracket must always be the first one closed (Last-In, First-Out behavior).",
      approach: "Use a stack to track unclosed opening brackets and match each closing bracket against the stack top.",
      steps: "1. Initialize an empty stack.\n2. For each character: if it's `(`, `[`, or `{`, push it.\n3. Otherwise, if the stack is empty or its top doesn't match the closing bracket, return `false`.\n4. Pop the top when matched.\n5. At the end, return `true` only if the stack is empty.",
    };
  }
  if (p.includes("binary search") || p.includes("rotated") || p.includes("first and last position")) {
    return {
      concept: "Sorted or partially sorted order lets you discard half of the remaining search space on every comparison.",
      approach: "Use binary search with `left` and `right` pointers (O(log n) time) instead of a linear scan.",
      steps: "1. Initialize `left = 0`, `right = n - 1`.\n2. While `left <= right`, compute `mid = left + (right - left) / 2`.\n3. Compare `nums[mid]` with `target` (or check which half is sorted / adjust bounds to find first vs last occurrence).\n4. Narrow `[left, right]` accordingly.",
    };
  }
  if (p.includes("linked list") || p.includes("cycle") || p.includes("middle node") || p.includes("nth node")) {
    return {
      concept: "Pointer manipulation (dummy head, prev/curr/next, or slow & fast pointers) lets you traverse or rewire nodes in O(1) extra space.",
      approach: "Use two pointers (slow moving 1 step, fast moving 2 steps, or a fixed gap of `n` nodes) and a dummy node when the head might change.",
      steps: "1. Handle empty or single-node edge cases first.\n2. Initialize pointers (e.g., `slow = head`, `fast = head`, or a `dummy` before `head`).\n3. Advance pointers carefully while checking `!= null` before dereferencing `.next`.\n4. Re-link nodes or return the target node.",
    };
  }
  if (p.includes("binary tree") || p.includes("symmetric") || p.includes("same tree") || p.includes("invert") || p.includes("level-order")) {
    return {
      concept: "Trees are naturally recursive structures: solving for a node combines results from its `left` and `right` subtrees (or uses BFS level by level).",
      approach: "Use DFS recursion for structural/depth/comparison problems, or a queue (`BFS`) for level-order processing.",
      steps: "1. Define the base case when `node` is null.\n2. For DFS: recurse on `node.left` and `node.right` and combine results.\n3. For BFS: push `root` into a queue and process `levelSize = queue.size()` nodes per level.",
    };
  }
  if (p.includes("island") || p.includes("flood fill") || p.includes("orange") || p.includes("grid")) {
    return {
      concept: "A 2D grid is an implicit graph where each cell connects to its 4 neighbors (up, down, left, right).",
      approach: "Use BFS (queue) when finding shortest time/distance across layers, or DFS/BFS to visit and mark connected components in-place or with a visited set.",
      steps: "1. Check grid bounds (`0 <= r < rows && 0 <= c < cols`) before accessing any cell.\n2. Mark visited cells immediately when pushing/visiting to avoid infinite loops.\n3. Explore the 4 directional offsets `(-1,0), (1,0), (0,-1), (0,1)`.",
    };
  }
  if (p.includes("course") || p.includes("prerequisite")) {
    return {
      concept: "Course prerequisites form a directed graph; finishing all courses is possible if and only if the graph has no cycle.",
      approach: "Use Kahn's topological sort (BFS with in-degree counts) or 3-state DFS cycle detection.",
      steps: "1. Build an adjacency list and an `indegree` array of size `numCourses`.\n2. Push all courses with `indegree == 0` into a queue.\n3. Pop a course, increment `completed`, and decrement `indegree` of each dependent course; enqueue any that reach 0.\n4. Return `completed == numCourses`.",
    };
  }
  if (p.includes("subarray") || p.includes("substring") || p.includes("water") || p.includes("anagram") || p.includes("duplicate")) {
    return {
      concept: "Look for a way to avoid re-scanning overlapping windows or pairs by tracking state incrementally (counts, prefix sums, or two boundary pointers).",
      approach: "Consider a sliding window, prefix-sum + hash map, frequency array/map, or two pointers depending on whether elements are contiguous.",
      steps: "1. Identify what state needs to be tracked as you scan once through the input.\n2. Update your answer when the window/prefix condition holds.\n3. Shrink or advance pointers cleanly while maintaining invariants.",
    };
  }
  if (p.includes("coin") || p.includes("rob") || p.includes("stair") || p.includes("increasing subsequence") || p.includes("unique paths")) {
    return {
      concept: "Break the problem into overlapping subproblems where the optimal answer at step `i` depends only on smaller states.",
      approach: "Use Dynamic Programming: define `dp[i]` (or `dp[r][c]`) clearly, initialize base cases, and transition from smaller subproblems.",
      steps: "1. Define the meaning of `dp[i]` in one sentence.\n2. Set the base case (`dp[0]`, etc.) and unreachable sentinel if minimizing.\n3. Iterate in dependency order to fill `dp`, then return the final state.",
    };
  }
  if (p.includes("interval") || p.includes("jump") || p.includes("stock") || p.includes("temperature")) {
    return {
      concept: "Sorting by start point or maintaining a greedy/monotonic invariant as you sweep left-to-right simplifies comparisons.",
      approach: "Try sorting the input first (for intervals), tracking a running best/reach (greedy), or maintaining a monotonic stack of indices.",
      steps: "1. Establish the invariant you maintain after processing index `i`.\n2. Compare the current element against the previous merged interval, running extremum, or stack top.\n3. Update the state in O(1) amortized work per element.",
    };
  }

  return {
    concept: "Focus on the problem's core invariant and check the constraints—they usually tell you whether O(n) or O(n log n) is needed instead of O(n^2).",
    approach: "Choose a data structure (hash map, stack, queue, sorted array, or DP table) that turns repeated lookups into O(1) or O(log n).",
    steps: "1. Trace a small example by hand.\n2. Write down what information you need at each step.\n3. Handle empty, single-element, and boundary cases explicitly.",
  };
}

function analyzeUserCode(code, language) {
  const trimmed = (code || "").trim();
  const issues = [];

  if (!trimmed) {
    return "Your editor is currently empty. Start by loading or writing the starter code so you have the input/output parser ready.";
  }

  if (/TODO/i.test(trimmed)) {
    issues.push("There is still a `TODO` placeholder in your solution function—make sure your logic replaces the default stub return value.");
  }

  const lineCount = trimmed.split("\n").length;
  if (lineCount < 8) {
    issues.push("Your code looks incomplete—verify that input parsing, your algorithm, and printing output are all implemented.");
  }

  if (language === "java" && !/class\s+Main/.test(trimmed)) {
    issues.push("In Java, Judge0 expects `public class Main` with a `main` method.");
  }

  if (language === "python" && /\breturn\b/.test(trimmed) && /\bTrue\b|\bFalse\b/.test(trimmed)) {
    // Remind about lowercase true/false printing if user modifies main
    if (/print\([^)]*(?<!"true"|"false")\)/.test(trimmed) && !/"true"/.test(trimmed)) {
      issues.push('Double-check boolean output formatting: expected outputs use lowercase `"true"` / `"false"`, whereas Python `print(True)` prints capitalized `True`.');
    }
  }

  if (/for\s*\(/.test(trimmed) && (trimmed.match(/for\s*\(/g) || []).length >= 2) {
    issues.push("Check whether nested loops could exceed time limits on larger inputs (`n <= 10^5`), and inspect loop bounds for off-by-one errors (`< n` vs `<= n`).");
  }

  if (issues.length === 0) {
    issues.push(
      "Trace your code line-by-line on the first two examples and an edge case (empty input, single element, negative numbers, or duplicates). Also verify your printed format (spaces, newlines, or `[i,j]` brackets) matches the Output Format exactly."
    );
  }

  return issues.join(" ");
}

function buildFallbackHint({ problem, code, language, hintLevel, previousHints = [] }) {
  const guidance = inferTopicGuidance(problem || "");
  const codeNotes = analyzeUserCode(code, language);

  let hint = "";
  if (hintLevel === 1) {
    hint = `Conceptual Nudge:\n${guidance.concept}`;
  } else if (hintLevel === 2) {
    hint = `Suggested Approach:\n${guidance.approach}`;
  } else if (hintLevel === 3) {
    hint = `Algorithm Steps:\n${guidance.steps}`;
  } else {
    hint = `Debug Guidance (${language || "your code"}):\n${codeNotes}\n\nChecklist:\n- Verify edge cases mentioned in the constraints.\n- Confirm your function does not return the default stub value.\n- Check that stdout formatting matches the examples exactly.`;
  }

  if (previousHints.includes(hint)) {
    hint += `\n\nNext focus: Walk through Example 1 step-by-step with your current ${language || ""} variables and compare each intermediate state against what your algorithm expects.`;
  }

  return hint;
}

export async function getHint({
  problem,
  code = "",
  language = "cpp",
  hintLevel = 1,
  previousHints = [],
}) {
  const langLabel =
    language === "cpp"
      ? "C++"
      : language === "java"
      ? "Java"
      : language === "python"
      ? "Python"
      : language;

  const previousSection =
    Array.isArray(previousHints) && previousHints.length > 0
      ? previousHints
          .map((h, idx) => `Hint ${idx + 1}:\n${h}`)
          .join("\n\n")
      : "None yet.";

  const prompt = `You are CodePath Mentor, an encouraging and precise DSA coding tutor.

PROBLEM:
${problem || "No problem provided."}

SELECTED LANGUAGE:
${langLabel}

STUDENT'S CURRENT CODE:
\`\`\`${language || "text"}
${code || "// No code written yet."}
\`\`\`

PREVIOUS HINTS ALREADY GIVEN:
${previousSection}

CURRENT REQUEST:
${LEVEL_INSTRUCTIONS[hintLevel] || LEVEL_INSTRUCTIONS[1]}

STRICT RULES:
- Never provide the complete runnable solution.
- Build directly on the previous hints without repeating what was already explained.
- Tailor your guidance specifically to this problem, its input/output format, and the student's ${langLabel} code.
- Keep your response focused, structured, and easy to read (3-6 sentences or concise bullet steps).`;

  try {
    const text = await callGemini(prompt);
    return {
      hint: text,
      fallback: false,
      notice: null,
    };
  } catch (error) {
    console.warn("Gemini unavailable, returning offline mentor hint:", error.message);

    const reason =
      error.status === 429
        ? "Gemini rate limit reached"
        : error.status === 503
        ? "Gemini API key not configured"
        : "Gemini API temporarily unavailable";

    return {
      hint: buildFallbackHint({
        problem,
        code,
        language: langLabel,
        hintLevel,
        previousHints,
      }),
      fallback: true,
      notice: `${reason} — showing built-in mentor guidance.`,
    };
  }
}

export async function testGemini() {
  const text = await callGemini(
    "Reply with exactly: Gemini connection is working."
  );

  return {
    success: true,
    model: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
    response: text,
  };
}
