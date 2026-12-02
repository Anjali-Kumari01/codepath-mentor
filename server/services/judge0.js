const languageIds = {
  cpp: 54,
  java: 62,
  python: 71,
};

const REQUEST_TIMEOUT_MS = 25000;
const POLL_INTERVAL_MS = 800;
const MAX_POLL_ATTEMPTS = 12;

function createHttpError(message, status = 500) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function decodeBase64(value) {
  return value ? Buffer.from(value, "base64").toString("utf8") : "";
}

/**
 * Normalize line-by-line so trailing spaces/CR differences don't break matching,
 * while still preserving meaningful line breaks in multi-line outputs.
 */
export function normalizeOutput(value) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim().replace(/[ \t]+/g, " "))
    .join("\n")
    .trim();
}

function buildHeaders(base, apiKey) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (apiKey) {
    if (base.includes("rapidapi.com")) {
      headers["X-RapidAPI-Key"] = apiKey;
      try {
        headers["X-RapidAPI-Host"] = new URL(base).host;
      } catch {
        // Ignore invalid URL host extraction
      }
    } else {
      headers["X-Auth-Token"] = apiKey;
    }
  }

  return headers;
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw createHttpError(
        "Code execution timed out while waiting for Judge0.",
        504
      );
    }
    throw createHttpError(
      `Unable to reach Judge0 execution service (${error.message}).`,
      502
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function runCode({
  code,
  language,
  stdin = "",
  testCases = [],
}) {
  const base = (
    process.env.JUDGE0_URL || "https://ce.judge0.com"
  ).replace(/\/$/, "");

  const apiKey = (process.env.JUDGE0_API_KEY || "").trim();

  if (!languageIds[language]) {
    throw createHttpError(`Unsupported language: ${language}`, 400);
  }

  if (!code || !code.trim()) {
    throw createHttpError("Please enter your code before running.", 400);
  }

  const headers = buildHeaders(base, apiKey);

  function parseSubmissionResult(data) {
    return {
      statusId: data.status?.id ?? null,
      status: data.status?.description || "Unknown",
      stdout: decodeBase64(data.stdout),
      stderr: decodeBase64(data.stderr),
      compileOutput: decodeBase64(data.compile_output),
      message: decodeBase64(data.message),
      time: data.time ?? null,
      memory: data.memory ?? null,
    };
  }

  async function pollSubmission(token) {
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));

      const response = await fetchWithTimeout(
        `${base}/submissions/${encodeURIComponent(token)}?base64_encoded=true`,
        { method: "GET", headers }
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw createHttpError(
          data?.message || data?.error || `Judge0 polling failed (${response.status})`,
          response.status === 429 ? 429 : 502
        );
      }

      const statusId = data.status?.id;
      if (statusId !== 1 && statusId !== 2) {
        return parseSubmissionResult(data);
      }
    }

    throw createHttpError(
      "Judge0 execution remained in queue for too long. Please try again.",
      504
    );
  }

  async function execute(input = "") {
    const payload = {
      language_id: languageIds[language],
      source_code: Buffer.from(code, "utf8").toString("base64"),
      stdin: Buffer.from(String(input ?? ""), "utf8").toString("base64"),
    };

    const response = await fetchWithTimeout(
      `${base}/submissions?base64_encoded=true&wait=true`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const msg =
        response.status === 429
          ? "Judge0 rate limit reached. Please wait a moment and try again."
          : response.status >= 500
          ? `Judge0 execution service is temporarily unavailable (HTTP ${response.status}). Check JUDGE0_URL or try again shortly.`
          : data?.message ||
            data?.error ||
            `Judge0 request failed (${response.status})`;
      throw createHttpError(msg, response.status === 429 ? 429 : 502);
    }

    // Status 1 (In Queue) or 2 (Processing) can occur on busy Judge0 nodes even with wait=true
    if ((data.status?.id === 1 || data.status?.id === 2) && data.token) {
      return pollSubmission(data.token);
    }

    return parseSubmissionResult(data);
  }

  // TEST CASE EXECUTION
  if (Array.isArray(testCases) && testCases.length > 0) {
    const results = [];

    for (let i = 0; i < testCases.length; i++) {
      const test = testCases[i];

      try {
        const result = await execute(test.input);

        if (result.status === "Compilation Error") {
          results.push({
            testNumber: i + 1,
            passed: false,
            status: "Compilation Error",
            input: test.input,
            stdout: result.stdout,
            stderr: result.stderr,
            compileOutput: result.compileOutput,
            expected: String(test.expected ?? ""),
          });
          break;
        }

        if (result.status !== "Accepted") {
          results.push({
            testNumber: i + 1,
            passed: false,
            status: result.status,
            input: test.input,
            stdout: result.stdout,
            stderr: result.stderr,
            compileOutput: result.compileOutput,
            message: result.message,
            expected: String(test.expected ?? ""),
            time: result.time,
            memory: result.memory,
          });
          continue;
        }

        const passed =
          normalizeOutput(result.stdout) === normalizeOutput(test.expected);

        results.push({
          testNumber: i + 1,
          passed,
          status: passed ? "Passed" : "Wrong Answer",
          input: test.input,
          stdout: result.stdout,
          expected: String(test.expected ?? ""),
          stderr: result.stderr,
          time: result.time,
          memory: result.memory,
        });
      } catch (error) {
        throw createHttpError(
          `Could not execute test case ${i + 1}: ${error.message}`,
          error.status || 502
        );
      }
    }

    const passedCount = results.filter((r) => r.passed).length;
    const totalCount = testCases.length;
    const compileErr = results.find((r) => r.status === "Compilation Error");
    const firstExecErr = results.find(
      (r) => r.status !== "Passed" && r.status !== "Wrong Answer"
    );

    let overallStatus = "Wrong Answer";
    if (passedCount === totalCount) {
      overallStatus = "Accepted";
    } else if (compileErr) {
      overallStatus = "Compilation Error";
    } else if (firstExecErr) {
      overallStatus = firstExecErr.status;
    }

    const maxTime = results.reduce((acc, r) => {
      const t = parseFloat(r.time);
      return Number.isFinite(t) && (acc === null || t > acc) ? t : acc;
    }, null);

    const maxMemory = results.reduce((acc, r) => {
      const m = Number(r.memory);
      return Number.isFinite(m) && (acc === null || m > acc) ? m : acc;
    }, null);

    return {
      status: overallStatus,
      passedCount,
      totalCount,
      compileOutput: compileErr?.compileOutput || "",
      time: maxTime !== null ? String(maxTime) : null,
      memory: maxMemory,
      testResults: results,
    };
  }

  // NORMAL EXECUTION WITHOUT TEST CASES
  return execute(stdin);
}
