import React, { useState } from "react";
import { ClipboardCheck, FileText, BarChart3, Shield, Check, X, Search, FileUp, AlertCircle, Sparkles, BookOpen, Users, Plus, Trash2 } from "lucide-react";
import { Course, Review, HandoverDoc, UserProfile } from "../types";

interface AdminViewProps {
  courses: Course[];
  pendingReviews: Review[];
  onApproveReview: (id: string) => void;
  onRejectReview: (id: string) => void;
  handovers: HandoverDoc[];
  onAddHandover: (doc: HandoverDoc) => void;
  allUsers: UserProfile[];
  onUpdateUserRole: (targetUid: string, role: "admin" | "teacher" | "parent" | "student" | "pending") => Promise<void>;
  onUpdateCourse: (courseId: string, updatedFields: Partial<Course>) => Promise<void>;
}

export default function AdminView({
  courses,
  pendingReviews,
  onApproveReview,
  onRejectReview,
  handovers,
  onAddHandover,
  allUsers,
  onUpdateUserRole,
  onUpdateCourse
}: AdminViewProps) {
  const [activeSidebarTab, setActiveSidebarTab] = useState<"reviews" | "schedule" | "handover" | "stats" | "users">("reviews");
  const [userSearch, setUserSearch] = useState("");

  // Modals editing courses weekly outline schedule and reference uploading
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [weeklyScheduleEdit, setWeeklyScheduleEdit] = useState<string[]>([]);
  const [uploadingCourse, setUploadingCourse] = useState<Course | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [updatingUserUid, setUpdatingUserUid] = useState<string | null>(null);

  const startSimulatedUpload = (fileName: string) => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  // New Handover Form States
  const [newHandoName, setNewHandoName] = useState("");
  const [newHandoSemester, setNewHandoSemester] = useState("112下");
  const [newHandoAuthor, setNewHandoAuthor] = useState("");
  const [newHandoFlow, setNewHandoFlow] = useState("");
  const [newHandoTips, setNewHandoTips] = useState("");
  const [handoverSearch, setHandoverSearch] = useState("");

  const handleCreateHandover = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHandoName || !newHandoAuthor || !newHandoFlow) {
      alert("請完成填寫課程、交接人、與核定執行流程！");
      return;
    }

    const doc: HandoverDoc = {
      id: `h-sub-${Date.now()}`,
      courseName: newHandoName,
      semester: newHandoSemester,
      assistantName: newHandoAuthor,
      executionFlow: newHandoFlow,
      tips: newHandoTips || "無特殊除雷建議。",
      files: ["交接附檔_電子檔匯出_2026.pdf"]
    };

    onAddHandover(doc);
    setNewHandoName("");
    setNewHandoAuthor("");
    setNewHandoFlow("");
    setNewHandoTips("");
    alert("交接備忘文件成功刊登至 NCU 助教交接庫中！");
  };

  // Filtered handovers list
  const filteredHandovers = handovers.filter((h) =>
    h.courseName.toLowerCase().includes(handoverSearch.toLowerCase()) ||
    h.assistantName.toLowerCase().includes(handoverSearch.toLowerCase()) ||
    h.executionFlow.toLowerCase().includes(handoverSearch.toLowerCase())
  );

  return (
    <div id="admin-workspace-layout" className="bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-850 grid grid-cols-1 md:grid-cols-4 min-h-[620px] text-slate-100">
      {/* Left Sidebar Menu */}
      <div className="md:col-span-1 bg-slate-950 p-6 flex flex-col justify-between border-r border-slate-850">
        <div>
          {/* Brand header */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-xs text-white">
              NCU
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">管理員工作台</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded mt-0.5 inline-block font-mono">
                助教端
              </p>
            </div>
          </div>

          {/* Navigation link elements */}
          <div className="space-y-1">
            <button
              onClick={() => setActiveSidebarTab("reviews")}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeSidebarTab === "reviews"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <span className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4" /> 心得審核區
              </span>
              {pendingReviews.length > 0 && (
                <span className="bg-red-500 text-white text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full animate-pulse">
                  {pendingReviews.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveSidebarTab("schedule")}
              className={`w-full flex items-center gap-2 px-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeSidebarTab === "schedule"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <FileUp className="w-4 h-4" /> 課程與進度管理
            </button>

            <button
              onClick={() => setActiveSidebarTab("handover")}
              className={`w-full flex items-center gap-2 px-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeSidebarTab === "handover"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <FileText className="w-4 h-4" /> 歷屆備課/交接庫
            </button>

            <button
              onClick={() => setActiveSidebarTab("stats")}
              className={`w-full flex items-center gap-2 px-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeSidebarTab === "stats"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <BarChart3 className="w-4 h-4" /> 學期選課數據大統計
            </button>

            <button
              onClick={() => setActiveSidebarTab("users")}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeSidebarTab === "users"
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" /> 帳號權限管理
              </span>
              {allUsers.filter((u) => u.role === "pending").length > 0 && (
                <span className="bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse shrink-0">
                  {allUsers.filter((u) => u.role === "pending").length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Brand identity banner */}
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-[10px] text-slate-500 space-y-1">
          <div className="flex items-center gap-1 font-bold text-slate-400">
            <Shield className="w-3.5 h-3.5 text-blue-500" /> 系統防衛中
          </div>
          <p className="leading-relaxed">本工作台受 NCU Portal 學籍驗證接口保護，僅供開課教授、排班助教管理審核。</p>
        </div>
      </div>

      {/* Right Content Area Pane */}
      <div className="md:col-span-3 bg-slate-950/40 p-6 md:p-8 flex flex-col justify-between min-h-[500px]">
        {/* Statistics highlights directly from top bar of Screenshot 2 */}
        <div className="grid grid-cols-3 gap-3 mb-6 shrink-0">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold flex justify-between items-center">
              心得待審核
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
            </div>
            <div className="text-3xl font-extrabold text-orange-400 mt-1">{pendingReviews.length} 份</div>
            <p className="text-[10px] text-slate-500 mt-1">需助教核實過濾廣告</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">已經核准發佈</div>
            <div className="text-3xl font-extrabold text-blue-400 mt-1">5 份</div>
            <p className="text-[10px] text-slate-500 mt-1">已被點擊修課驗證標章</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold flex items-center justify-between">
              備課庫文件
              <FileText className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div className="text-3xl font-extrabold text-indigo-400 mt-1">{handovers.length} 份</div>
            <p className="text-[10px] text-slate-500 mt-1">歷屆備課交接指引</p>
          </div>
        </div>

        {/* Tab conditional panels */}
        <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-4">
          {activeSidebarTab === "reviews" && (
            <div className="space-y-4">
              <div className="border-b border-slate-850 pb-3">
                <h3 className="font-bold text-white text-base">待審核修課心得評論庫</h3>
                <p className="text-slate-400 text-xs mt-1">
                  學生在網上遞交的最新心得，管理助教需人工審批，核對甜難度等指標，方可過濾垃圾潛在廣告訊息。
                </p>
              </div>

              {pendingReviews.map((r) => {
                // Find matching course details if any
                const targetC = courses.find((c) => c.id === r.courseId);

                return (
                  <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm hover:border-slate-700 transition-all">
                    {/* Top title and scoring matrix of pending review card */}
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-blue-400 font-black text-sm">《{r.courseName}》</span>
                          <span className="text-slate-500 text-xs font-medium">代碼: {r.courseId}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          提交者：<b>{r.submitter}</b> | 授課學期：{targetC?.semester || "112下"}
                        </p>
                      </div>

                      {/* Sweet rating, difficulty rating pills from Screenshot 2 */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold bg-amber-950 text-amber-400 px-2 py-1 rounded">
                          綜合評★ {r.rating}
                        </span>
                        <span className="text-[10px] font-bold bg-blue-950 text-blue-400 px-2 py-1 rounded border border-blue-900/40">
                          甜度：{r.sweetness}/5
                        </span>
                        <span className="text-[10px] font-bold bg-red-950 text-red-400 px-2 py-1 rounded border border-red-900/40">
                          硬度：{r.difficulty}/5
                        </span>
                      </div>
                    </div>

                    {/* Testimonial body Content textbox */}
                    <p className="text-xs text-slate-300 font-serif leading-relaxed italic bg-slate-950/60 p-4 rounded-xl border border-slate-850 whitespace-pre-wrap">
                      「{r.content}」
                    </p>

                    {/* Meta options row */}
                    <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-slate-850 text-[11px] text-slate-400">
                      <div className="flex items-center gap-3">
                        <span>作業負擔：<b className="text-slate-200">{r.homeworkAmount}</b></span>
                        <span>考核對照：<b className="text-slate-200">{r.examTypes.join("、")}</b></span>
                        {r.verified === "none" ? (
                          <span className="text-red-400">⚠️ 匿名提交 (未經驗證)</span>
                        ) : (
                          <span className="text-sky-400 font-bold">✔ 具真實學籍 (NCU 學籍已驗證過)</span>
                        )}
                      </div>

                      {/* Interactive Button Clicks approved/reject */}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onRejectReview(r.id)}
                          className="bg-red-950 hover:bg-red-900 border border-red-900 text-red-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> 駁回心得
                        </button>
                        <button
                          type="button"
                          onClick={() => onApproveReview(r.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-all shadow-md flex items-center gap-1 hover:scale-105 duration-200"
                        >
                          <Check className="w-3.5 h-3.5" /> 核准並發佈
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {pendingReviews.length === 0 && (
                <div className="text-center p-12 bg-slate-900 rounded-2xl border border-dashed border-slate-800 space-y-2">
                  <ClipboardCheck className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400 font-bold">待審核隊列清空！</p>
                  <p className="text-[11px] text-slate-500">所有學生遞交的課程心得均被核查完畢。學生群益守護成功。</p>
                </div>
              )}
            </div>
          )}

          {activeSidebarTab === "schedule" && (
            <div className="space-y-4">
              <div className="border-b border-slate-850 pb-3">
                <h3 className="font-bold text-white text-base">課程大綱與進度管理</h3>
                <p className="text-slate-400 text-xs mt-1">助教可以更動每堂課程的 18 週進度、補充專有名詞標籤，或上傳講義電子對照檔。</p>
              </div>

              {/* Course schedule lists */}
              <div className="space-y-3">
                {courses.map((c) => (
                  <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex justify-between items-center flex-wrap gap-4 animate-fade-in">
                    <div>
                      <div className="font-bold text-white text-sm flex items-center gap-2">
                        {c.name}
                        <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-750">
                          {c.id}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">授課：{c.professor} | 類別：{c.category} | 共 {c.weeklySchedule?.length || 0} 週進度</div>

                      {/* Display already uploaded PDF references */}
                      {c.referenceFiles && c.referenceFiles.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {c.referenceFiles.map((f, idx) => (
                            <span key={idx} className="bg-slate-950 text-slate-400 text-[10px] px-2 py-0.5 rounded-lg border border-slate-850 flex items-center gap-1">
                              📄 {f}
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (confirm(`確認自雲端庫移除檔案 《${f}》 嗎？這將不會連帶刪除本地檔案。`)) {
                                    const updated = c.referenceFiles?.filter((file) => file !== f) || [];
                                    await onUpdateCourse(c.id, { referenceFiles: updated });
                                  }
                                }}
                                className="text-red-400 hover:text-red-500 font-bold ml-1 text-sm bg-transparent hover:bg-slate-900 w-4 h-4 rounded-full flex items-center justify-center transition-colors"
                                title="刪除檔案"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 text-xs">
                      <button
                        onClick={() => {
                          setEditingCourse(c);
                          setWeeklyScheduleEdit([...(c.weeklySchedule || [])]);
                        }}
                        className="bg-slate-850 text-slate-300 hover:text-white hover:bg-slate-800 px-3 py-2 border border-slate-755 rounded-xl transition-all font-semibold active:scale-95 cursor-pointer"
                      >
                        編輯週大綱進度
                      </button>
                      <button
                        onClick={() => {
                          setUploadingCourse(c);
                          setUploadProgress(0);
                          setSelectedFile(null);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-xl font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center gap-1"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        上傳參考文件 (PDF)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSidebarTab === "handover" && (
            <div className="space-y-5">
              <div className="border-b border-slate-850 pb-3 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-white text-base">歷屆備課與交接經驗庫</h3>
                  <p className="text-slate-400 text-xs mt-1">「助教鐵打的衙門、流水的兵」。在這裡存放往屆助教對特定科目的執行流程與避雷針！</p>
                </div>
                {/* Search in handovers */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute text-slate-500 left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="搜尋交接科目、作者或內容..."
                    value={handoverSearch}
                    onChange={(e) => setHandoverSearch(e.target.value)}
                    className="bg-slate-900 text-xs text-slate-300 border border-slate-800 rounded-xl pl-8 pr-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Handover database list */}
              <div className="space-y-4">
                {filteredHandovers.map((h) => (
                  <div key={h.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="bg-blue-950 text-blue-400 text-[10px] font-bold px-2.5 py-0.5 rounded border border-blue-900/40">
                          {h.semester} 交接
                        </span>
                        <h4 className="font-bold text-white text-sm mt-1">{h.courseName} — 備忘指引</h4>
                      </div>
                      <span className="text-xs text-slate-400 font-semibold">撰寫：{h.assistantName}</span>
                    </div>

                    <div className="text-xs text-slate-300 leading-relaxed font-serif bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                      <b className="block text-slate-400 text-[10px] uppercase font-sans tracking-widest mb-1">🛠️ 執行流程與經驗點撥</b>
                      {h.executionFlow}
                    </div>

                    <div className="text-xs text-amber-300 leading-relaxed bg-amber-950/25 p-3 rounded-lg border border-amber-900/30">
                      <b className="block text-amber-400 text-[10px] uppercase font-sans tracking-widest mb-1">🔥 避雷避坑建議</b>
                      {h.tips}
                    </div>

                    <div className="flex gap-2">
                      {h.files.map((f, i) => (
                        <span key={i} className="text-[10px] bg-slate-950 text-slate-400 hover:text-white px-2 py-1 rounded-md border border-slate-850 flex items-center gap-1 cursor-not-allowed">
                          📁 {f}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Handover record board */}
              <form onSubmit={handleCreateHandover} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                <h4 className="font-bold text-white text-sm flex items-center gap-1 border-b border-slate-800 pb-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  新增交接經驗備忘錄 (助教傳承)
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-400">課程名稱 *</label>
                    <input
                      type="text"
                      required
                      placeholder="例：微積分一 / 資料結構"
                      value={newHandoName}
                      onChange={(e) => setNewHandoName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">您的生平大名與稱呼 *</label>
                    <input
                      type="text"
                      required
                      placeholder="例：章同學 (大四學姊)"
                      value={newHandoAuthor}
                      onChange={(e) => setNewHandoAuthor(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 pb-1 block">核定科目執行流程與時間點控制 *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="例：W1 需去 NCU Portal 掛出分組合約書，W8 回收心得，W18 實作展示並邀請外校專家評分..."
                    value={newHandoFlow}
                    onChange={(e) => setNewHandoFlow(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500 font-serif"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 pb-1 block">給後任學長姐/學弟妹避雷避坑心得</label>
                  <textarea
                    rows={2}
                    placeholder="例：期末專題外系同學若沒拿捏好，記憶體段錯誤（Segment Fault）會大出錯，建議於 W14 多開輔導班..."
                    value={newHandoTips}
                    onChange={(e) => setNewHandoTips(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500 font-serif"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    發布至備課交接庫 (傳承留名)
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeSidebarTab === "stats" && (
            <div className="space-y-6">
              <div className="border-b border-slate-850 pb-3">
                <h3 className="font-bold text-white text-base">學期選課數據大統計</h3>
                <p className="text-slate-400 text-xs mt-1">
                  中大平台選課心得覆蓋率與課程大綱整合率等核心維度雷達指標對照。
                </p>
              </div>

              {/* Statistics diagnostic flow panel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                  <h4 className="font-bold text-white text-xs uppercase tracking-widest">選課滿意度回訪佔比</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">平均星等反饋 (標準為 4 顆星)</span>
                      <span className="font-bold text-slate-250">★ 4.2 / 5.0 (卓越)</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: "84%" }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">學生一週內回訪率</span>
                      <span className="font-bold text-slate-250">92% (續航極高)</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: "92%" }} />
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-white text-xs uppercase tracking-widest mb-1">系統防護與認證績效</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">學生提交的心得中，經由 Portal 學籍連動進行「真實學籍驗證」的覆蓋率已達 78%，累計篩選防堵廣告與垃圾推銷資訊達 12 次。</p>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono text-right bg-slate-950 border border-slate-850 rounded px-2 py-0.5 mt-3 self-end">
                    STATUS: SECURE (100% ONLINE)
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSidebarTab === "users" && (
            <div className="space-y-4">
              <div className="border-b border-slate-850 pb-3 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-white text-base">中大選課平台：系統帳號權限管理中心</h3>
                  <p className="text-slate-400 text-xs mt-1">
                    當前連線之 Firebase 註冊帳號列表。管理員可動態指派各使用者為「教師」、「家長」或「學生」角色，決定其介面與發表權限。
                  </p>
                </div>

                {/* Search users input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute text-slate-500 left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="搜尋姓名或電子信箱..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="bg-slate-900 text-xs text-slate-300 border border-slate-800 rounded-xl pl-8 pr-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* User Profiles card/list */}
              <div className="space-y-3">
                {allUsers
                  .filter(
                    (u) =>
                      u.displayName.toLowerCase().includes(userSearch.toLowerCase()) ||
                      u.email.toLowerCase().includes(userSearch.toLowerCase())
                  )
                  .map((u) => {
                    const isHardcodedAdmin = ["samsam60215@gmail.com", "yifenchiang4@gmail.com", "cello08040413@gmail.com"].includes(u.email);

                    return (
                      <div
                        key={u.uid}
                        className="bg-slate-900 border border-slate-850 hover:border-slate-800 transition-all p-4 rounded-2xl flex items-center justify-between flex-wrap gap-4"
                      >
                        {/* Avatar & Identifiers info column */}
                        <div className="flex items-center gap-3">
                          <img
                            src={u.photoURL}
                            alt={u.displayName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 object-cover"
                          />
                          <div>
                            <div className="font-bold text-white text-sm flex items-center gap-1.5">
                              {u.displayName}
                              {isHardcodedAdmin && (
                                <span className="bg-red-950 text-red-400 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border border-red-900/50">
                                  預設創始管理
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 font-mono">{u.email}</div>
                          </div>
                        </div>

                        {/* Current Role status label */}
                        <div className="flex items-center gap-3 flex-wrap">
                          <div>
                            {u.role === "admin" && (
                              <span className="bg-red-950 text-red-400 border border-red-900/40 text-[10px] uppercase font-bold px-2.5 py-1 rounded">
                                🛡️ 系統管理員 / TA
                              </span>
                            )}
                            {u.role === "teacher" && (
                              <span className="bg-purple-950 text-purple-400 border border-purple-900/40 text-[10px] uppercase font-bold px-2.5 py-1 rounded">
                                🎓 授課教師 (教授)
                              </span>
                            )}
                            {u.role === "parent" && (
                              <span className="bg-amber-950 text-amber-400 border border-amber-900/40 text-[10px] uppercase font-bold px-2.5 py-1 rounded">
                                👪 關懷家長 (讀者)
                              </span>
                            )}
                            {u.role === "student" && (
                              <span className="bg-sky-950 text-sky-400 border border-sky-900/40 text-[10px] uppercase font-bold px-2.5 py-1 rounded">
                                🎒 中大學生 (評論員)
                              </span>
                            )}
                            {u.role === "pending" && (
                              <span className="bg-slate-800 text-slate-400 border border-slate-700/60 text-[10px] uppercase font-bold px-2.5 py-1 rounded animate-pulse">
                                ⏳ 暫無權限 (待分權)
                              </span>
                            )}
                          </div>

                          {/* Role alteration selector trigger options with safety loading feedback */}
                          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
                            <button
                              disabled={updatingUserUid !== null}
                              onClick={async () => {
                                setUpdatingUserUid(u.uid);
                                try {
                                  await onUpdateUserRole(u.uid, "student");
                                  alert(`成功指派《${u.displayName}》為【中大學生 (評論員)】！`);
                                } catch (err) {
                                  alert("指派失敗，請確認 Firebase 資料庫連線或管理者帳號寫入權限。");
                                } finally {
                                  setUpdatingUserUid(null);
                                }
                              }}
                              className={`px-2 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                                u.role === "student"
                                  ? "bg-sky-500 text-slate-950 shadow-sm"
                                  : "text-slate-400 hover:text-white"
                              } ${updatingUserUid === u.uid ? "opacity-30 cursor-wait" : ""}`}
                            >
                              指派學生
                            </button>
                            <button
                              disabled={updatingUserUid !== null}
                              onClick={async () => {
                                setUpdatingUserUid(u.uid);
                                try {
                                  await onUpdateUserRole(u.uid, "teacher");
                                  alert(`成功指派《${u.displayName}》為【授課教師 (教授)】！`);
                                } catch (err) {
                                  alert("指派失敗，請確認 Firebase 資料庫連線或管理者帳號寫入權限。");
                                } finally {
                                  setUpdatingUserUid(null);
                                }
                              }}
                              className={`px-2 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                                u.role === "teacher"
                                  ? "bg-purple-600 text-white shadow-sm"
                                  : "text-slate-400 hover:text-white"
                              } ${updatingUserUid === u.uid ? "opacity-30 cursor-wait" : ""}`}
                            >
                              指派教師
                            </button>
                            <button
                              disabled={updatingUserUid !== null}
                              onClick={async () => {
                                setUpdatingUserUid(u.uid);
                                try {
                                  await onUpdateUserRole(u.uid, "parent");
                                  alert(`成功指派《${u.displayName}》為【關懷家長 (讀者)】！`);
                                } catch (err) {
                                  alert("指派失敗，請確認 Firebase 資料庫連線或管理者帳號寫入權限。");
                                } finally {
                                  setUpdatingUserUid(null);
                                }
                              }}
                              className={`px-2 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                                u.role === "parent"
                                  ? "bg-amber-500 text-slate-950 shadow-sm"
                                  : "text-slate-400 hover:text-white"
                              } ${updatingUserUid === u.uid ? "opacity-30 cursor-wait" : ""}`}
                            >
                              指派家長
                            </button>
                            <button
                              disabled={updatingUserUid !== null}
                              onClick={async () => {
                                setUpdatingUserUid(u.uid);
                                try {
                                  await onUpdateUserRole(u.uid, "admin");
                                  alert(`成功指派《${u.displayName}》為【系統管理員 / TA】！`);
                                } catch (err) {
                                  alert("指派失敗，請確認 Firebase 資料庫連線或管理者帳號寫入權限。");
                                } finally {
                                  setUpdatingUserUid(null);
                                }
                              }}
                              className={`px-2 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                                u.role === "admin"
                                  ? "bg-red-600 text-white shadow-sm"
                                  : "text-slate-400 hover:text-white"
                              } ${updatingUserUid === u.uid ? "opacity-30 cursor-wait" : ""}`}
                              title={isHardcodedAdmin ? "此為預設創始管理員帳號" : "轉為管理員"}
                            >
                              {updatingUserUid === u.uid ? "變更中..." : "管理/TA"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                {allUsers.length === 0 && (
                  <div className="text-center p-12 bg-slate-900 border border-dashed border-slate-800 rounded-2xl">
                    <Users className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-bounce" />
                    <p className="text-xs text-slate-400 font-bold">目前無使用者連線</p>
                    <p className="text-[10px] text-slate-500 mt-1">需有其他使用者登入此 Applet 系統，才會列出以供分配權限。</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Global Footer panel */}
        <div className="border-t border-slate-850/60 pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 shrink-0">
          <span>校內權益安全中心：111-113 週大綱心得聯防面板</span>
          <span>管理者權限：國立中央大學系統 TAs 室</span>
        </div>
      </div>

      {/* 編輯週大綱進度 modal */}
      {editingCourse && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4 font-sans text-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-fade-in">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 bg-slate-1050 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-bold text-white text-sm">編輯週大綱進度</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">《{editingCourse.name}》• 課程代碼 {editingCourse.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 w-8 h-8 rounded-full flex items-center justify-center font-bold text-base cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="flex justify-between items-center shrink-0">
                <span className="text-slate-300 font-bold">目前週進度大綱列表 ({weeklyScheduleEdit.length} 週)：</span>
                <button
                  type="button"
                  onClick={() => setWeeklyScheduleEdit([...weeklyScheduleEdit, `W${weeklyScheduleEdit.length + 1}: 新增進度單元`])}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition shadow cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  新增一週
                </button>
              </div>

              <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1">
                {weeklyScheduleEdit.map((sched, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <span className="w-12 text-[10.5px] font-mono text-slate-400 font-bold text-right">W{idx + 1}:</span>
                    <input
                      type="text"
                      value={sched}
                      onChange={(e) => {
                        const copy = [...weeklyScheduleEdit];
                        copy[idx] = e.target.value;
                        setWeeklyScheduleEdit(copy);
                      }}
                      className="flex-1 bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 focus:border-blue-500 outline-none font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const copy = weeklyScheduleEdit.filter((_, i) => i !== idx);
                        setWeeklyScheduleEdit(copy);
                      }}
                      className="text-red-400 hover:text-red-300 font-bold px-2 py-1 bg-slate-950 hover:bg-red-950/20 border border-slate-800 rounded-xl cursor-pointer"
                      title="刪除此週"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {weeklyScheduleEdit.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <BookOpen className="w-8 h-8 mx-auto text-slate-700 mb-2" />
                  無大綱進度，點按右上方按鈕新增進度。
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-1050 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onUpdateCourse(editingCourse.id, { weeklySchedule: weeklyScheduleEdit });
                  setEditingCourse(null);
                  alert("大綱週進度更新與 Portal 雲對接同步成功！");
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-bold transition shadow-md cursor-pointer"
              >
                儲存更新
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 上傳參考文件 (PDF) modal */}
      {uploadingCourse && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4 font-sans text-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full overflow-hidden flex flex-col shadow-2xl animate-fade-in">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 bg-slate-1050 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-bold text-white text-sm">上傳參考文件 (PDF)</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">《{uploadingCourse.name}》• 備課文件投影片與講義上傳</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadingCourse(null)}
                className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 w-8 h-8 rounded-full flex items-center justify-center font-bold text-base cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Drag and Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const files = e.dataTransfer?.files;
                  if (files && files.length > 0) {
                    const file = files[0];
                    if (file.name.toLowerCase().endsWith(".pdf")) {
                      setSelectedFile(file);
                      startSimulatedUpload(file.name);
                    } else {
                      alert("系統限定僅可安全儲存 PDF 格式參考大綱/講義附檔！");
                    }
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                  isDragging
                    ? "border-blue-500 bg-blue-950/25"
                    : "border-slate-800 bg-slate-950/40 hover:bg-slate-950/60 hover:border-slate-700"
                }`}
                onClick={() => {
                  const input = document.getElementById("pdf-file-selector");
                  input?.click();
                }}
              >
                <input
                  id="pdf-file-selector"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files.length > 0) {
                      const file = files[0];
                      if (file.name.toLowerCase().endsWith(".pdf")) {
                        setSelectedFile(file);
                        startSimulatedUpload(file.name);
                      } else {
                        alert("限上傳學科 PDF 參考講義大綱檔案！");
                      }
                    }
                  }}
                />

                <FileUp className="w-10 h-10 text-slate-500 mb-3" />
                <p className="font-bold text-slate-300">拖曳 PDF 檔案至此處，或</p>
                <p className="text-blue-400 font-semibold mt-1 hover:underline">點擊選取本機 PDF 參考講義</p>
                <p className="text-[10px] text-slate-500 mt-2 font-mono">支援 PDF 單個檔案大小 25MB 以內</p>
              </div>

              {/* Upload state and Progress animation feedback */}
              {selectedFile && (
                <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-300 truncate max-w-[70%]">📄 {selectedFile.name}</span>
                    <span className="text-slate-400 font-mono font-bold">{uploadProgress}%</span>
                  </div>

                  {/* Progress slide track */}
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-1.5 rounded-full transition-all duration-100"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>

                  {uploadProgress === 100 ? (
                    <p className="text-emerald-400 font-bold text-[10px] flex items-center gap-1 mt-1">
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> 上傳完成！副檔已建立於雲端庫。
                    </p>
                  ) : (
                    <p className="text-slate-500 text-[10px] animate-pulse">正在寫入中大安全儲存空間...</p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-1050 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setUploadingCourse(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl cursor-pointer"
              >
                關閉
              </button>
              <button
                type="button"
                disabled={!selectedFile || uploadProgress < 100}
                onClick={async () => {
                  if (selectedFile && uploadingCourse) {
                    const currentFiles = uploadingCourse.referenceFiles || [];
                    const updatedFiles = [...currentFiles, selectedFile.name];
                    await onUpdateCourse(uploadingCourse.id, { referenceFiles: updatedFiles });
                    setUploadingCourse(null);
                    alert(`檔案《${selectedFile.name}》已成功上傳並跟課程《${uploadingCourse.name}》大綱綁定連動！`);
                  }
                }}
                className={`px-5 py-2 rounded-xl font-bold shadow-md transition-all ${
                  selectedFile && uploadProgress === 100
                    ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                }`}
              >
                確認綁定檔案
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
