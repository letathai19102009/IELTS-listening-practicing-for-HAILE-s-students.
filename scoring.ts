export type Q = { id: string; question_number: number; question_type: string; question_text: string; options: string[] | null; correct_answer: string; explanation: string | null };
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
export const isCorrect = (user: string | undefined, correct: string) => !!user && correct.split("|").some((c) => norm(c) === norm(user));
// Bảng quy đổi tham khảo (Academic) cho đề 40 câu; đề ngắn được quy đổi theo tỷ lệ.
const T: [number, number][] = [[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[6,3.5],[4,3]];
export function bandFromScore(correct: number, total = 40) {
  const s = Math.round((correct / total) * 40);
  return T.find(([min]) => s >= min)?.[1] ?? 2.5;
}
