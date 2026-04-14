import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const STATE_PATH = new URL('../data/state.json', import.meta.url);
const stateFilePath = fileURLToPath(STATE_PATH);

async function ensureDir() {
  await mkdir(path.dirname(stateFilePath), { recursive: true });
}

const MAX_RECENT_TITLES = 8;

export async function loadState() {
  await ensureDir();
  try {
    const raw = await readFile(stateFilePath, 'utf8');
    const parsed = JSON.parse(raw);
    const runIndex =
      typeof parsed.runIndex === 'number' && parsed.runIndex >= 0
        ? parsed.runIndex
        : 0;
    let recentTitles = [];
    if (Array.isArray(parsed.recentTitles)) {
      recentTitles = parsed.recentTitles
        .filter((t) => typeof t === 'string' && t.trim())
        .map((t) => t.trim().slice(0, 220))
        .slice(-MAX_RECENT_TITLES);
    }
    return { runIndex, recentTitles };
  } catch {
    /* first run */
  }
  return { runIndex: 0, recentTitles: [] };
}

export async function saveState(state) {
  await ensureDir();
  await writeFile(stateFilePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}
