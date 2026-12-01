import spawn from "cross-spawn";
import { lstat, realpath } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
import { serviceError, type ServiceError } from "./cli.js";

const OUTPUT_BYTES = 1024 * 1024;
const STDERR_BYTES = 64 * 1024;
const TERMINATION_GRACE_MS = 500;
const BASE_REFS = [
  "refs/remotes/origin/HEAD",
  "refs/remotes/origin/main",
  "refs/remotes/origin/master",
  "refs/heads/main",
  "refs/heads/master",
];
// Read-only queries must not take index locks or start a filesystem monitor.
const READ_ONLY = ["--no-optional-locks", "--literal-pathspecs", "-c", "core.fsmonitor=false"];

const badOutput = () => serviceError("BAD_GIT_OUTPUT", "Invalid Git output.", 502);
const timedOut = () => serviceError("GIT_TIMEOUT", "Git request timed out.", 504);
export const gitUnavailable = () => serviceError("GIT_UNAVAILABLE", "Git is unavailable.", 503);

type GitResult = { code: number; stdout: string; stderr: string };

export async function runGit(
  cwd: string,
  args: string[],
  deadline: number,
  binary = "git",
): Promise<GitResult> {
  const remaining = deadline - Date.now();
  if (remaining <= 0) throw timedOut();
  // Resolve the selected checkout, not one redirected by inherited Git environment variables.
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.toUpperCase().startsWith("GIT_")),
  );
  return await new Promise((resolve, reject) => {
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(binary, args, {
        cwd,
        env: { ...env, LC_ALL: "C", GIT_NO_LAZY_FETCH: "1", GIT_TERMINAL_PROMPT: "0" },
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
    } catch {
      reject(gitUnavailable());
      return;
    }
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let fault: ServiceError | null = null;
    let settled = false;
    let grace: NodeJS.Timeout | undefined;
    const finish = (result: GitResult | ServiceError) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(grace);
      if ("code" in result && typeof result.code === "number") resolve(result as GitResult);
      else reject(result);
    };
    const terminate = (error: ServiceError) => {
      if (fault) return;
      fault = error;
      child.kill("SIGTERM");
      grace = setTimeout(() => {
        child.kill("SIGKILL");
        grace = setTimeout(() => finish(error), TERMINATION_GRACE_MS);
      }, TERMINATION_GRACE_MS);
    };
    const timer = setTimeout(() => terminate(timedOut()), remaining);
    for (const [stream, output, limit] of [
      [child.stdout!, stdout, OUTPUT_BYTES],
      [child.stderr!, stderr, STDERR_BYTES],
    ] as const) {
      let size = 0;
      stream.on("data", (value: Buffer) => {
        size += value.length;
        if (size > limit)
          terminate(serviceError("GIT_OUTPUT_TOO_LARGE", "Git output is too large.", 413));
        else output.push(value);
      });
    }
    child.on("error", () => finish(gitUnavailable()));
    child.on("close", (code) => {
      if (fault) return finish(fault);
      if (code === null) return finish(timedOut());
      finish({
        code,
        stdout: Buffer.concat(stdout).toString("utf8"),
        stderr: Buffer.concat(stderr).toString("utf8"),
      });
    });
  });
}

function inside(path: string, parent: string): boolean {
  const suffix = relative(parent, path);
  return suffix !== ".." && !suffix.startsWith(`..${sep}`) && !isAbsolute(suffix);
}

async function isRealDirectory(path: string): Promise<boolean> {
  try {
    return (await lstat(path)).isDirectory() && (await realpath(path)) === path;
  } catch (caught) {
    if ((caught as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw caught;
  }
}

/** Parses NUL-terminated `ls-tree --name-only -z` paths below `prefix` into folder names. */
export function treeNames(output: string, prefix: string): Set<string> {
  const names = new Set<string>();
  if (output === "") return names;
  if (!output.endsWith("\0")) throw badOutput();
  for (const path of output.slice(0, -1).split("\0")) {
    if (!path.startsWith(prefix)) throw badOutput();
    const name = path.slice(prefix.length);
    if (!name || name.includes("/")) throw badOutput();
    names.add(name);
  }
  return names;
}

/**
 * Returns the archive folder names that have not landed: those missing from the archive folder of
 * the first existing base ref (origin/HEAD, origin/main, origin/master, main, master, else HEAD).
 * Returns null when Git cannot decide for this checkout: shared or external planning, a directory
 * outside a work tree, or Git missing. Callers then keep the board's pre-Git behaviour.
 */
export async function pendingArchiveNames(
  directory: string,
  root: string,
  planningRoot: string,
  names: string[],
  deadline: number,
  binary = "git",
): Promise<string[] | null> {
  if (planningRoot !== join(root, "openspec")) return null;
  const archive = join(planningRoot, "changes", "archive");
  if (!names.length || !(await isRealDirectory(archive))) return [];
  let top: string;
  try {
    const reported = await runGit(directory, ["rev-parse", "--show-toplevel"], deadline, binary);
    if (reported.code !== 0) return null;
    if (!reported.stdout.endsWith("\n") || !isAbsolute(reported.stdout.slice(0, -1)))
      throw badOutput();
    top = await realpath(reported.stdout.slice(0, -1));
  } catch (caught) {
    if ((caught as ServiceError).code === "GIT_UNAVAILABLE") return null;
    throw caught;
  }
  if (!inside(planningRoot, top)) return null;
  const refs = await runGit(
    top,
    [...READ_ONLY, "for-each-ref", "--format=%(refname)", ...BASE_REFS],
    deadline,
    binary,
  );
  if (refs.code !== 0 || (refs.stdout && !refs.stdout.endsWith("\n"))) throw badOutput();
  // for-each-ref also matches descendants of a requested prefix; only exact refs are bases.
  const available = new Set(refs.stdout ? refs.stdout.slice(0, -1).split("\n") : []);
  const base = BASE_REFS.find((ref) => available.has(ref)) ?? "HEAD";
  const prefix = `${relative(top, archive).split(sep).join("/")}/`;
  const listed = await runGit(
    top,
    [...READ_ONLY, "ls-tree", "-d", "--name-only", "-z", base, "--", prefix],
    deadline,
    binary,
  );
  if (listed.code !== 0) {
    // An unborn HEAD has no tree yet, so nothing has landed.
    if (base === "HEAD" && /^fatal: Not a valid object name HEAD\r?\n?$/.test(listed.stderr))
      return names;
    throw badOutput();
  }
  const landed = treeNames(listed.stdout, prefix);
  return names.filter((name) => !landed.has(name));
}
