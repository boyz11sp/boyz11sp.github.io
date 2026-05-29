import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, BookOpen, Search, HelpCircle, Loader2, Bot, User, Trash2 } from "lucide-react";
import { ChatMessage, DictTerm } from "../types";
import { initialDictTerms } from "../mockData";

interface AIAdvisorProps {
  onSuggestSelect: (courseName: string) => void;
}

export default function AIAdvisor({ onSuggestSelect }: AIAdvisorProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "dict">("chat");

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-init",
      sender: "ai",
      text: "哈囉！我是中大選課 AI 助理。你可以對我說：\n「我想找一門甜度高、作業少、適合修資工系導論前的通識課」或是\n「推薦我很扎實、能學到手寫神經網路底子的硬課！」\n我能立刻為你解惑與推薦！",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Dict Dictionary State
  const [dictSearch, setDictSearch] = useState("");
  const [selectedTerm, setSelectedTerm] = useState<DictTerm | null>(initialDictTerms[0]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Submit message to server
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `m-u-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Setup payload matching history schema
      const historyPayload = messages.map(m => ({
        sender: m.sender,
        text: m.text
      }));

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload
        })
      });

      if (!response.ok) {
        throw new Error("伺服器連線失敗。請確認 GEMINI_API_KEY 已配置。");
      }

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: `m-a-${Date.now()}`,
        sender: "ai",
        text: data.reply || "我目前無法回答這個問題，請再試一次。",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: `m-err-${Date.now()}`,
        sender: "ai",
        text: `⚠️ 抱歉！連線發生異常：${error.message || "未知原因"}。請確認您已在 Secrets 面板配置 GEMINI_API_KEY，且伺服器已啟動。`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "m-reset",
        sender: "ai",
        text: "歷史對話已重設！請問有什麼其他中大課程或是學科名稱想向我詢問的嗎？",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
  };

  // Filter dictionary terms
  const filteredTerms = initialDictTerms.filter(t =>
    t.term.toLowerCase().includes(dictSearch.toLowerCase()) ||
    t.translation.includes(dictSearch) ||
    t.academicDefinition.includes(dictSearch)
  );

  const quickPrompts = [
    "找一門甜度爆表、不扣考的通識課",
    "想推薦適合零基礎小白的程式課",
    "哪幾門課平時作業比較重或考試多？",
    "介紹土木系的重力大刀課到底有多硬？"
  ];

  return (
    <div id="ai-advisor-panel" className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[680px]">
      {/* Upper Brand Promo Banner */}
      <div className="bg-gradient-to-br from-indigo-950 to-slate-900 p-4 text-white relative overflow-hidden">
        <div className="absolute right-2 bottom-2 text-indigo-800 font-mono text-8xl font-black opacity-10 select-none">
          NCU
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-r from-amber-400 to-yellow-500 p-1.5 rounded-lg text-slate-950 animate-pulse">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-wide">Gemini 選課 AI 導論助教</h3>
            <p className="text-[10px] text-slate-300">結合 Google Gemini 思考，即時解析中大課綱、繁易度與學科術語</p>
          </div>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="bg-slate-50 p-1 border-b border-slate-100 flex gap-1">
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "chat"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          AI 選課小幫手
        </button>
        <button
          onClick={() => setActiveTab("dict")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "dict"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          高中先修/名詞字典
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0 bg-slate-50/50">
        {activeTab === "chat" ? (
          /* Chat pane */
          <div className="flex-1 flex flex-col overflow-hidden min-h-0">
            {/* Message Flow */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.sender === "ai" && (
                    <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0 border border-blue-100 text-xs font-bold">
                      助
                    </div>
                  )}

                  <div className="max-w-[85%]">
                    <div
                      className={`p-3 rounded-2xl text-xs whitespace-pre-wrap leading-relaxed shadow-sm ${
                        msg.sender === "user"
                          ? "bg-blue-600 text-white rounded-tr-none"
                          : "bg-white text-slate-800 border border-slate-100 rounded-tl-none"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <p className={`text-[10px] text-slate-400 mt-1 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-2 justify-start">
                  <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0 border border-blue-100 text-xs font-bold animate-spin">
                    <Loader2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="max-w-[85%]">
                    <div className="bg-white text-slate-500 border border-slate-100 p-3 rounded-2xl text-xs rounded-tl-none flex items-center gap-2 shadow-sm">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                      思考最佳推薦並彙整大綱中...
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Select Tooltips */}
            {messages.length === 1 && (
              <div className="px-4 pb-2">
                <p className="text-[10px] text-slate-400 font-semibold mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" /> 點擊快速諮詢助教：
                </p>
                <div className="flex flex-wrap gap-1">
                  {quickPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(p)}
                      className="text-[10px] bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 px-2 py-1 rounded-full text-left transition-all border border-slate-200/50"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Send Zone */}
            <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-1.5 shrink-0">
              <button
                onClick={clearChat}
                title="清除對話紀錄"
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <input
                type="text"
                placeholder="輸入例如：『我想找輕鬆、甜、有程式的課程』"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage(inputValue);
                }}
                disabled={isLoading}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-800 disabled:opacity-50"
              />
              <button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white p-2 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Dict Translation Mode */
          <div className="flex-1 flex flex-col overflow-hidden min-h-0 p-4">
            <div className="mb-3 px-1">
              <p className="text-[11px] text-slate-500 mb-2 leading-relaxed">
                🎓 專為<b>高中一上入學新生、備審中</b>同學打造的「專業學術術語『秒懂』翻譯字典」。對資管、資工等大一術語感到痛苦？點選解鎖！
              </p>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolut text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="搜尋高頻術語，如：指標、二元樹..."
                  value={dictSearch}
                  onChange={(e) => setDictSearch(e.target.value)}
                  className="w-full bg-white text-xs text-slate-800 border border-slate-200 rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex-1 flex gap-3 overflow-hidden min-h-0">
              {/* Term list */}
              <div className="w-2/5 overflow-y-auto border-r border-slate-100 pr-1.5 space-y-1.5 scrollbar-thin">
                {filteredTerms.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedTerm(item)}
                    className={`w-full text-left p-2 rounded-lg text-[10px] font-semibold transition-all ${
                      selectedTerm?.id === item.id
                        ? "bg-blue-50 text-blue-700 border-l-2 border-blue-600"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    <div className="font-mono truncate">{item.term}</div>
                    <div className="text-slate-500 truncate mt-0.5">{item.translation}</div>
                  </button>
                ))}
                {filteredTerms.length === 0 && (
                  <div className="text-[10px] text-slate-400 p-2 text-center">無匹配名詞</div>
                )}
              </div>

              {/* Term Detail */}
              <div className="w-3/5 bg-white rounded-xl border border-slate-100 p-3 overflow-y-auto flex flex-col justify-between scrollbar-thin">
                {selectedTerm ? (
                  <div className="space-y-3">
                    <div>
                      <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        來源：{selectedTerm.sourceCourse}
                      </span>
                      <h4 className="font-bold text-xs text-slate-900 mt-1">{selectedTerm.term}</h4>
                      <p className="text-slate-500 text-[10px] font-medium">{selectedTerm.translation}</p>
                    </div>

                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <div className="text-[9px] text-slate-400 font-bold mb-0.5">🎓 學術嚴謹定義</div>
                      <p className="text-[10px] text-slate-700 leading-relaxed font-serif">
                        {selectedTerm.academicDefinition}
                      </p>
                    </div>

                    <div className="bg-amber-50/70 p-2 rounded-lg border border-amber-100/60">
                      <div className="text-[9px] text-amber-600 font-bold mb-0.5 flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> 學長姐白話妙喻
                      </div>
                      <p className="text-[10px] text-slate-800 leading-relaxed italic">
                        「{selectedTerm.plainAnalogy}」
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 text-[11px] gap-1">
                    <HelpCircle className="w-6 h-6 text-slate-300" />
                    請點選左側術語解鎖秒懂定義
                  </div>
                )}

                {selectedTerm && (
                  <button
                    onClick={() => {
                      // Autocomplete and recommend matching courses
                      handleSendMessage(`告訴我更多關於 ${selectedTerm.term} 的概念，以及中大有哪堂課會教這個？`);
                      setActiveTab("chat");
                    }}
                    className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 text-[9px] font-bold py-1.5 rounded-lg text-center mt-3 cursor-pointer transition-all"
                  >
                    在 AI 助教對話箱中展開學習 &rarr;
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
