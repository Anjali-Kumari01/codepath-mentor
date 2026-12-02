import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import { runCode } from "./services/judge0.js";
import { getHint, testGemini } from "./services/mentor.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const defaultOrigins = [
    "https://codepath-mentor-frontend.onrender.com",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
];

const envOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

const corsOptions = {
    origin(origin, callback) {
        const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : origin;
        if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
            return callback(null, true);
        }
        const err = new Error(`Origin not allowed by CORS: ${origin}`);
        err.status = 403;
        return callback(err);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
};

// Middleware (CORS placed before all API routes + explicit OPTIONS preflight)
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(
    express.json({
        limit: "1mb",
    })
);

// Health Check
app.get("/api/health", (req, res) => {
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const hasGemini = Boolean(
        geminiKey && geminiKey !== "put_your_gemini_api_key_here"
    );

    res.status(200).json({
        success: true,
        message: "CodePath Mentor API is running",
        geminiConfigured: hasGemini,
        judge0Url: process.env.JUDGE0_URL || "https://ce.judge0.com",
    });
});

// Gemini Diagnostic
app.get("/api/ai-test", async (req, res) => {
    try {
        const result = await testGemini();

        res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        console.error("Gemini diagnostic error:", error.message);

        res.status(error.status || 500).json({
            success: false,
            error: error.message || "Gemini diagnostic failed",
            status: error.status || 500,
        });
    }
});

// Run Code / Test Code
app.post("/api/run", async (req, res) => {
    try {
        const body = req.body || {};
        const code = body.code;
        const language = body.language;
        const stdin = body.stdin ?? "";
        const testCases = body.testCases ?? [];

        if (typeof code !== "string" || !code.trim()) {
            return res.status(400).json({
                success: false,
                error: "Please enter your code before running.",
            });
        }

        const supportedLanguages = ["cpp", "java", "python"];
        if (!supportedLanguages.includes(language)) {
            return res.status(400).json({
                success: false,
                error: "Unsupported programming language. Use C++, Java or Python.",
            });
        }

        if (typeof stdin !== "string") {
            return res.status(400).json({
                success: false,
                error: "Standard input must be a string.",
            });
        }

        if (!Array.isArray(testCases)) {
            return res.status(400).json({
                success: false,
                error: "Test cases must be an array.",
            });
        }

        if (testCases.length > 10) {
            return res.status(400).json({
                success: false,
                error: "Maximum 10 test cases allowed per execution.",
            });
        }

        for (let i = 0; i < testCases.length; i++) {
            const test = testCases[i];
            if (
                !test ||
                typeof test.input !== "string" ||
                !Object.prototype.hasOwnProperty.call(test, "expected")
            ) {
                return res.status(400).json({
                    success: false,
                    error: `Invalid test case at position ${i + 1}. Each test case needs input and expected output.`,
                });
            }
        }

        console.log(
            `Running ${language} code | Test cases: ${testCases.length}`
        );

        const result = await runCode({
            code,
            language,
            stdin,
            testCases,
        });

        return res.status(200).json({
            success: true,
            mode: testCases.length > 0 ? "test" : "run",
            ...result,
        });
    } catch (error) {
        console.error("Code execution error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            error: error.message || "Code execution failed.",
        });
    }
});

// AI Mentor / Progressive Hints
app.post("/api/hint", async (req, res) => {
    try {
        const {
            problem,
            code = "",
            language = "cpp",
            hintLevel = 1,
            previousHints = [],
        } = req.body || {};

        if (typeof problem !== "string" || !problem.trim()) {
            return res.status(400).json({
                success: false,
                error: "Problem statement is missing.",
            });
        }

        if (
            !Number.isInteger(hintLevel) ||
            hintLevel < 1 ||
            hintLevel > 4
        ) {
            return res.status(400).json({
                success: false,
                error: "Hint level must be between 1 and 4.",
            });
        }

        if (!Array.isArray(previousHints)) {
            return res.status(400).json({
                success: false,
                error: "Previous hints must be an array.",
            });
        }

        const result = await getHint({
            problem,
            code: typeof code === "string" ? code : "",
            language,
            hintLevel,
            previousHints: previousHints.filter((h) => typeof h === "string"),
        });

        return res.status(200).json({
            success: true,
            hint: result.hint,
            fallback: result.fallback,
            notice: result.notice,
        });
    } catch (error) {
        console.error("AI Mentor error:", error.message);

        return res.status(error.status || 500).json({
            success: false,
            error: error.message || "AI Mentor request failed.",
            status: error.status || 500,
        });
    }
});

// Handle unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        error: "API endpoint not found.",
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error("Server error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    res.status(error.status || 500).json({
        success: false,
        error: error.message || "Internal server error.",
    });
});

// Start server
app.listen(PORT, () => {
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const hasGemini = Boolean(
        geminiKey && geminiKey !== "put_your_gemini_api_key_here"
    );

    console.log(`CodePath Mentor API running on http://localhost:${PORT}`);
    console.log(
        `Judge0 endpoint: ${process.env.JUDGE0_URL || "https://ce.judge0.com"}`
    );
    if (!hasGemini) {
        console.warn(
            "Warning: GEMINI_API_KEY is not set. /api/hint will use built-in fallback guidance."
        );
    }
});
