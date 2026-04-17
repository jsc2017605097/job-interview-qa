/**
 * Gọi API kiểu OpenAI Chat Completions (OpenAI, NVIDIA NIM / integrate, v.v.).
 * NVIDIA: đặt OPENAI_BASE_URL=https://integrate.api.nvidia.com/v1 và khóa trong OPENAI_API_KEY hoặc NVIDIA_API_KEY.
 */
export async function generateInterviewContent({
  apiKey,
  baseUrl,
  model,
  systemPrompt,
  userMessage,
  temperature = 0.7,
  maxTokens = 2800,
  topP,
  reasoningEffort,
}) {
  const url = `${baseUrl.replace(/\/$/, '')}/chat/completions`;

  const body = {
    model,
    temperature,
    max_tokens: maxTokens,
    stream: false,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
  };
  if (topP != null && !Number.isNaN(topP)) {
    body.top_p = topP;
  }
  if (reasoningEffort) {
    body.reasoning_effort = reasoningEffort;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || JSON.stringify(data) || res.statusText;
    throw new Error(`LLM API lỗi ${res.status}: ${msg}`);
  }

  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') {
    throw new Error('Phản hồi API không có nội dung text.');
  }
  return text.trim();
}
