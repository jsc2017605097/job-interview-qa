import 'dotenv/config';
import cron from 'node-cron';
import { STACKS } from './constants.js';
import { generateInterviewContent } from './openai.js';
import { buildUserMessage, getSystemPrompt } from './prompt.js';
import { loadState, saveState } from './state.js';
import { sendLongMessage } from './telegram.js';

function requireEnv(name) {
  const v = process.env[name];
  if (!v || !String(v).trim()) {
    throw new Error(`Thiếu biến môi trường: ${name}`);
  }
  return String(v).trim();
}

function apiKeyFromEnv() {
  const key =
    process.env.OPENAI_API_KEY?.trim() || process.env.NVIDIA_API_KEY?.trim();
  if (!key) {
    throw new Error('Thiếu OPENAI_API_KEY hoặc NVIDIA_API_KEY');
  }
  return key;
}

function numEnv(name, fallback) {
  const raw = process.env[name]?.trim();
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function pickStack(runIndex) {
  return STACKS[runIndex % STACKS.length];
}

function extractTitleFromContent(text) {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (t) return t.slice(0, 220);
  }
  return '';
}

async function runJob() {
  const botToken = requireEnv('TELEGRAM_BOT_TOKEN');
  const chatId = requireEnv('TELEGRAM_CHAT_ID');
  const apiKey = apiKeyFromEnv();
  const baseUrl = process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
  const temperature = numEnv('LLM_TEMPERATURE', 0.7);
  const maxTokens = Math.floor(numEnv('LLM_MAX_TOKENS', 2800));
  const topPRaw = process.env.LLM_TOP_P?.trim();
  const topP = topPRaw === undefined || topPRaw === '' ? undefined : Number(topPRaw);
  const reasoningEffort = process.env.LLM_REASONING_EFFORT?.trim() || undefined;

  const state = await loadState();
  const stack = pickStack(state.runIndex);

  console.log(
    `[${new Date().toISOString()}] Sinh bộ interview: stack=${stack} (chủ đề do AI chọn), runIndex=${state.runIndex}`,
  );

  const text = await generateInterviewContent({
    apiKey,
    baseUrl,
    model,
    systemPrompt: getSystemPrompt(),
    userMessage: buildUserMessage(stack, {
      recentTitles: state.recentTitles,
      runIndex: state.runIndex,
    }),
    temperature,
    maxTokens,
    topP: topP !== undefined && Number.isFinite(topP) ? topP : undefined,
    reasoningEffort,
  });

  await sendLongMessage({
    botToken,
    chatId,
    text,
  });

  const title = extractTitleFromContent(text);
  if (title) {
    state.recentTitles = [...state.recentTitles, title].slice(-8);
  }
  state.runIndex += 1;
  await saveState(state);
  console.log(`[${new Date().toISOString()}] Đã gửi Telegram, runIndex mới=${state.runIndex}`);
}

const once = process.argv.includes('--once');

if (once) {
  runJob().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
} else {
  const expr = process.env.CRON_EXPRESSION?.trim() || '0 8 * * *';
  const tz = process.env.TZ?.trim() || 'Asia/Ho_Chi_Minh';

  if (!cron.validate(expr)) {
    console.error(`CRON_EXPRESSION không hợp lệ: ${expr}`);
    process.exit(1);
  }

  console.log(`Cron: "${expr}" (${tz})`);
  cron.schedule(
    expr,
    () => {
      runJob().catch((err) => console.error(err));
    },
    { timezone: tz },
  );
}
