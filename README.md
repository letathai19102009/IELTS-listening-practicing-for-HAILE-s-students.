# IELTS Listening Master
Next.js 14 + TypeScript + Tailwind + Supabase.

## Chạy
1. `npm install`
2. Tạo project Supabase, chạy `supabase/schema.sql` rồi `supabase/seed.sql` trong SQL Editor. Bật Google provider nếu cần.
3. `cp .env.example .env.local` và điền URL + anon key.
4. `npm run dev`

## Đã có
Auth (đăng ký/đăng nhập/Google/quên mật khẩu), Dashboard + biểu đồ band, làm bài Practice/Exam (audio 1 lần ở Exam, timer, tự nộp, tự lưu, Question Navigator, flag), chấm điểm + quy đổi band, Answer Review + transcript, schema đầy đủ có FK/index/RLS.

## Chưa có (làm tiếp)
Sidebar/Header, Mock Test đủ 40 câu, Vocabulary + Flashcards/Spaced Repetition, Progress Analytics theo Part/dạng câu, Admin Dashboard (upload audio, tạo đề), các dạng câu Matching/Map/Table, chấm điểm phía server (hiện đáp án có thể đọc từ client – nên chuyển sang RPC/Edge Function).
Audio mẫu dùng Web Speech API đọc transcript; hãy upload MP3 vào Supabase Storage rồi điền `audio_url`. Nội dung seed là mô phỏng, không phải đề IELTS chính thức.
