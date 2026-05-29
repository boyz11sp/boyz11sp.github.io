export interface Course {
  id: string; // 課程代碼
  name: string; // 課程名稱
  professor: string; // 授課教授
  semester: string; // 授課學年度
  category: "專業" | "通識" | "實驗" | "體育";
  rating: number; // 綜合評分星數
  sweetness: number; // 甜度 1-5
  difficulty: number; // 難度 1-5
  homework: "很少" | "適中" | "很多";
  exams: string[]; // ["筆試", "報告", "專題", "小考"]之一或多個
  englishTaught: boolean; // 是否全英
  credits: number; // 學分數
  gradeLetter: string; // 平均成績級距 e.g., "GPA A", "GPA B+"
  description: string; // 課程描述大綱
  weeklySchedule: string[]; // 每週進度大綱 e.g., ["W1: 課程簡介與機器學習概述", "W2: 線性代數與微積分基礎觀念回顧", ...]
  referenceFiles?: string[]; // 課程參考文件 (PDF) e.g., ["ML_syllabus.pdf"]
}

export interface Review {
  id: string; // 心得ID
  courseId: string; // 對應的課程代碼
  courseName: string;
  submitter: string; // 提交人e.g. "林同學", "匿名提交"
  submitterUid?: string; // 提交人UID
  rating: number; // 綜合星數
  sweetness: number; // 甜度星數
  difficulty: number; // 難度星數
  content: string; // 心得內容
  verified: "verified" | "anonymous" | "none"; // 修課學籍驗證狀態
  examTypes: string[]; // 修課心得回報的考試類型
  homeworkAmount: "很少" | "適中" | "很多";
  timestamp: string; // 提交時間
  status: "pending" | "approved" | "rejected"; // 助教審核狀態
}

export interface DictTerm {
  id: string;
  term: string; // 英文名
  translation: string; // 繁中翻譯
  academicDefinition: string; // 學術嚴謹定義
  plainAnalogy: string; // 學長姐白話秒懂妙喻
  sourceCourse: string; // 來源科目 e.g., "資料結構"
}

export interface HandoverDoc {
  id: string;
  courseName: string;
  semester: string;
  assistantName: string;
  executionFlow: string; // 交接執行流程
  tips: string; // 給後任的避雷建議
  files: string[]; // 附帶參考文件名稱
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: "admin" | "teacher" | "parent" | "student" | "pending";
}
