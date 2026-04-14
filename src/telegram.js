/** Giới hạn cứng của Bot API (ký tự). */
const TG_MAX = 4096;
/**
 * Độ dài tối đa mỗi phần nội dung trước khi gắn tiền tố (1/n).
 * Tiền tố kiểu "(99/99)\n" có thể ~10–12 ký tự; chừa margin để không vượt TG_MAX.
 */
const BODY_CHUNK_MAX = 4070;

/**
 * Chia tin nhắn để không vượt giới hạn Telegram (đếm theo đơn vị string JS / UTF-16).
 */
export function splitForTelegram(text, maxLen = BODY_CHUNK_MAX) {
  if (text.length <= maxLen) return [text];
  const parts = [];
  let rest = text;
  while (rest.length > 0) {
    if (rest.length <= maxLen) {
      parts.push(rest);
      break;
    }
    let chunk = rest.slice(0, maxLen);
    const breakAt = Math.max(
      chunk.lastIndexOf('\n\n'),
      chunk.lastIndexOf('\n'),
      chunk.lastIndexOf(' '),
    );
    if (breakAt > maxLen * 0.5) {
      chunk = rest.slice(0, breakAt).trimEnd();
    }
    if (chunk.length === 0) {
      chunk = rest.slice(0, maxLen);
    }
    parts.push(chunk);
    rest = rest.slice(chunk.length).trimStart();
  }
  return parts;
}

export async function sendTelegramMessage({ botToken, chatId, text, parseMode }) {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const body = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
  };
  if (parseMode) body.parse_mode = parseMode;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    const desc = data?.description || res.statusText;
    throw new Error(`Telegram sendMessage lỗi: ${desc}`);
  }
  return data;
}

export async function sendLongMessage(opts) {
  const chunks = splitForTelegram(opts.text);
  for (let i = 0; i < chunks.length; i += 1) {
    const prefix = chunks.length > 1 ? `(${i + 1}/${chunks.length})\n` : '';
    let body = prefix + chunks[i];
    if (body.length > TG_MAX) {
      const sub = splitForTelegram(body, TG_MAX - 1);
      for (const s of sub) {
        await sendTelegramMessage({ ...opts, text: s });
      }
      continue;
    }
    await sendTelegramMessage({
      ...opts,
      text: body,
    });
  }
}
