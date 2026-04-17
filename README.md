# job-interview-stack-qa

Bot Telegram sinh nội dung ôn phỏng vấn kỹ thuật theo stack.

## Mục tiêu

Project này là bản tách ra từ `job-interview`, nhưng thay vì chỉ gửi bài học nền tảng theo stack, bản này tập trung vào:

- câu hỏi phỏng vấn theo stack
- câu trả lời mẫu ngắn gọn, đúng bản chất
- giải thích thêm để người đọc hiểu sâu hơn
- gợi ý tự học tiếp nếu chưa nắm được

## Format đầu ra

Mỗi lần chạy, bot sẽ chọn một stack trong danh sách cấu hình và sinh nội dung dạng:

- tiêu đề chủ đề interview
- vì sao chủ đề này hay gặp khi phỏng vấn
- 4 đến 6 câu hỏi
- mỗi câu có:
  - câu hỏi
  - câu trả lời
  - giải thích thêm
  - điểm dễ nhầm
  - gợi ý tìm hiểu thêm
- phần tổng kết cuối buổi ôn

## Stack đang xoay vòng

Hiện tại đang dùng:

- Node.js
- Python
- Java
- Go

Có thể sửa tại `src/constants.js`.

## Cách chạy

```bash
npm install
cp .env.example .env
npm run once
```

Chạy theo cron:

```bash
npm start
```

## Biến môi trường chính

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `OPENAI_API_KEY` hoặc `NVIDIA_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`
- `CRON_EXPRESSION`
- `TZ`

## Gợi ý dùng thực tế

Nếu muốn sát nhu cầu hơn, có thể mở rộng thêm:

- tách stack theo level junior / middle / senior
- thêm `TOPICS` hoặc `FOCUS_AREAS` để ưu tiên API, DB, system design...
- lưu lịch sử câu hỏi đã gửi để tránh trùng sâu hơn
- xuất thêm file markdown ngoài Telegram nếu muốn làm kho tài liệu ôn tập
