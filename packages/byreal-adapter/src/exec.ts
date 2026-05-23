import { spawn } from "node:child_process";
import type { CliResult } from "@cfo/shared";

const DEFAULT_TIMEOUT_MS = 30_000;
const CLI_COMMAND = "npx";

/**
 * Spawn byreal-cli with `-o json`, capture stdout/stderr, enforce a timeout.
 * This is the ONLY place in the codebase that touches the CLI process.
 */
export function execByreal<T = unknown>(
  args: string[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<CliResult<T>> {
  return new Promise((resolve) => {
    const start = Date.now();
    const fullArgs = ["byreal", ...args, "-o", "json"];
    let stdout = "";
    let stderr = "";
    let settled = false;

    const child = spawn(CLI_COMMAND, fullArgs, {
      shell: true,
      env: { ...process.env },
      stdio: ["ignore", "pipe", "pipe"],
    });

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill("SIGTERM");
        resolve({
          ok: false,
          data: null,
          error: `Timed out after ${timeoutMs}ms`,
          rawOutput: stdout,
          exitCode: -1,
          durationMs: Date.now() - start,
        });
      }
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on("error", (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({
          ok: false,
          data: null,
          error: err.message,
          rawOutput: stdout,
          exitCode: -1,
          durationMs: Date.now() - start,
        });
      }
    });

    child.on("close", (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        const exitCode = code ?? -1;
        let data: T | null = null;
        let error: string | null = null;

        if (exitCode === 0) {
          try {
            data = JSON.parse(stdout) as T;
          } catch {
            error = `Failed to parse JSON: ${stdout.slice(0, 200)}`;
          }
        } else {
          error = stderr || `Process exited with code ${exitCode}`;
        }

        resolve({
          ok: exitCode === 0 && error === null,
          data,
          error,
          rawOutput: stdout,
          exitCode,
          durationMs: Date.now() - start,
        });
      }
    });
  });
}
