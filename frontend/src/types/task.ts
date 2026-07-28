export type TaskCategory = "学习" | "工作" | "购物" | "生活" | "健康" | "旅行" | "财务" | "家庭" | "娱乐" | "其它";
export type TaskQuadrant = "第一象限" | "第二象限" | "第三象限" | "第四象限";

export interface Task {
  id: number;
  title: string;
  description: string;
  category: TaskCategory;
  importance: number;
  urgency: number;
  quadrant: TaskQuadrant;
  date: string | null;
  time: string | null;
  deadline: string | null;
  location: string | null;
  people: string | null;
  estimated_minutes: number | null;
  completed: boolean;
  ai_reason: string;
  source_text: string;
  created_at: string;
  updated_at: string;
}

export type TaskPayload = Partial<Omit<Task, "id" | "created_at" | "updated_at">>;
