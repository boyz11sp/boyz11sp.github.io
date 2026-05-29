import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded client to prevent crash if GEMINI_API_KEY is missing at build time
let aiClient: any = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in project secrets. Please configure it in the AI Studio Settings side panel.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. Chatbot Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `你是一個在國立中央大學（NCU - 中大）為學生解答選課、介紹心得、解答大一衔接學科術語的暖心「中大選課 AI 導論助教」。
目前中大系統內有以下核心科目的資料：
* 機器學習 (113102205, 黃漢文教授, 專業, 3學分, 112下): 甜度3/5 (中等), 難度5/5 (高難度手刻 Numpy NN), 作業很多、期末有專題與報告。
* 心理學概論 (113501528, 王小明教授, 通識, 2學分, 112下): 甜度5/5 (甜度爆表), 難度2/5 (涼爽), 作業很少、不扣考, 分組報告期末研討。
* Python程式設計 (111103514, 林大同教授, 專業, 3學分, 112上): 全英授課 (EMI), 甜度4/5, 難度2/5, 適合小白, 作業很少, 筆試加專題。
* 社會學入門 (112100874, 李文斌教授, 通識, 2學分, 112下): 甜度3/5, 難度3/5, 作業適中, 考試為小考與分組田野觀察報告。
* 資訊管理導論 (IM2001, 陳翠芳教授, 專業, 3學分, 112上): 甜度3/5, 難度3/5, 探索 ERP 與 CRM, 有資管系統分組專題。
* 科技、生活與法律通識 (CC1023, 林冠宇教授, 通識, 2學分, 112下): 甜度4/5, 難度3/5, 幽默解析網路發言法律責任與智慧財產權。
* 音樂與藝術欣賞 (CC1024, 趙萬宇教授, 通識, 2學分, 112下): 甜度5/5, 難度1/5, 免音理基礎, 欣賞巴哈到 Hans Zimmer 現場解說，極甜。
* 土木工程精算與重力大刀 (CE7041, 曾估勳教授, 專業, 3學分, 111下): 甜度1/5, 難度5/5, 結構運算與破壞應力, 硬核魔王刀課。

回答規範：
1. 必須以繁體中文 (台灣風格，如『通識』, 『學分』, 『助教』, 『甜課』) 回答，保持溫暖和鼓勵，像個學長姊。
2. 當有高中職生諮詢大學課程時，要用「學長姐白話妙喻」介紹名詞。
3. 如果被問到如何選課，請引導他按自選指標篩選，並推薦最符合他形容（如想放鬆、想挑戰硬核、想學AI基礎）的具體課程。
4. 回答不可以過長，控制在三到四段內，方便在聊天小視窗閱讀。`;

    const contents: any[] = [];

    if (Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const reply = response.text || "助教這兩天有點忙碌，請再試一次！";
    res.json({ reply });
  } catch (error: any) {
    console.error("Gemini API Error in /api/gemini/chat:", error);
    res.status(500).json({ error: error.message || "伺服器呼叫 Gemini 人工智慧時發生錯誤。" });
  }
});

// 2. Main Server Runner
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NCU Hub Express] Server running on http://localhost:${PORT}`);
  });
}

startServer();
