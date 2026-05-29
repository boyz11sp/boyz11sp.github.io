import React, { useState, useEffect } from "react";
import { Sparkles, GraduationCap, LayoutDashboard, Shield, BarChart3, HelpCircle, BookOpen, Layers, LogOut } from "lucide-react";
import { Course, Review, HandoverDoc } from "./types";
import StudentView from "./components/StudentView";
import AdminView from "./components/AdminView";
import ProfessorView from "./components/ProfessorView";
import AIAdvisor from "./components/AIAdvisor";
import { useAuth } from "./context/AuthContext";
import { db, handleFirestoreError, OperationType } from "./firebase";
import { doc, setDoc, updateDoc } from "firebase/firestore";

export default function App() {
  const {
    user,
    profile,
    authReady,
    loginWithGoogle,
    logout,
    courses,
    reviews,
    pendingReviews,
    handovers,
    allUsers
  } = useAuth();

  // Role Navigator State (student, ta, professor)
  const [activeRole, setActiveRole] = useState<"student" | "ta" | "professor">("student");

  // Automatically adjust default active navigation view when user role loads
  useEffect(() => {
    if (profile) {
      if (profile.role === "admin") {
        setActiveRole("ta");
      } else if (profile.role === "teacher") {
        setActiveRole("professor");
      } else {
        setActiveRole("student");
      }
    }
  }, [profile]);

  // AI sidebar panel toggler
  const [aiSidebarOpen, setAiSidebarOpen] = useState(true);

  // Suggest link from AI chatbot
  const [selectedCourseFromOutside, setSelectedCourseFromOutside] = useState<string | null>(null);

  // Approve pending review logic syncing with Firestore
  const handleApproveReview = async (id: string) => {
    try {
      const matched = pendingReviews.find((r) => r.id === id);
      if (!matched) return;

      // 1. Mark review status as approved
      const reviewRef = doc(db, "reviews", id);
      await updateDoc(reviewRef, { status: "approved" });

      // 2. Recalculate and update the corresponding Course average rating
      const courseId = matched.courseId;
      const courseRef = doc(db, "courses", courseId);

      // We gather current approved reviews for this course
      const currentCourseReviews = [
        ...reviews.filter((r) => r.courseId === courseId && r.id !== id),
        { ...matched, status: "approved" }
      ];

      if (currentCourseReviews.length > 0) {
        const averageRating = currentCourseReviews.reduce((sum, r) => sum + r.rating, 0) / currentCourseReviews.length;
        await updateDoc(courseRef, { rating: averageRating });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${id}`);
    }
  };

  // Reject pending review logic syncing with Firestore
  const handleRejectReview = async (id: string) => {
    try {
      const reviewRef = doc(db, "reviews", id);
      await updateDoc(reviewRef, { status: "rejected" });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reviews/${id}`);
    }
  };

  // Add submitted review from student into Firestore
  const handleAddReview = async (newReview: Review) => {
    try {
      const r: Review = {
        ...newReview,
        submitter: profile?.displayName || user?.displayName || "匿名中大同學",
        submitterUid: user?.uid || "mock-student-uid",
        status: "pending" // All student reviews go to pending first
      };
      
      const reviewRef = doc(db, "reviews", r.id);
      await setDoc(reviewRef, r);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${newReview.id}`);
    }
  };

  // Add handover memo from TA into Firestore
  const handleAddHandover = async (newHandover: HandoverDoc) => {
    try {
      const handoverRef = doc(db, "handovers", newHandover.id);
      await setDoc(handoverRef, newHandover);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `handovers/${newHandover.id}`);
    }
  };

  // Assign user roles by Admin into Firestore
  const handleUpdateUserRole = async (targetUid: string, role: "admin" | "teacher" | "parent" | "student" | "pending") => {
    try {
      const userRef = doc(db, "users", targetUid);
      await updateDoc(userRef, { role });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  // Update Course outline or reference documents
  const handleUpdateCourse = async (courseId: string, updatedFields: Partial<Course>) => {
    try {
      const courseRef = doc(db, "courses", courseId);
      await updateDoc(courseRef, updatedFields);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `courses/${courseId}`);
    }
  };

  const handleSuggestSelect = (courseName: string) => {
    setSelectedCourseFromOutside(courseName);
    setActiveRole("student");
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100 font-sans">
        <div className="space-y-4 text-center">
          <GraduationCap className="w-16 h-16 text-blue-500 animate-bounce mx-auto" />
          <h2 className="font-extrabold text-sm tracking-wider text-white">正在載入國立中央大學選課心得聯防平台...</h2>
          <p className="text-[10px] text-slate-500 font-mono">Firebase Real-time Socket Establishing...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 flex flex-col justify-between text-slate-100 font-sans p-6">
        <div className="max-w-md mx-auto my-auto w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-8 shadow-2xl relative overflow-hidden">
          {/* Subtle design blobs */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />

          {/* Header Title */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/25">
              <GraduationCap className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">國立中央大學選課心得系統</h2>
            <p className="text-[10.5px] text-indigo-400 font-mono tracking-widest uppercase">NCU HUB & COURSE DATA</p>
          </div>

          <div className="border-t border-slate-800 pt-6 space-y-4">
            <p className="text-xs leading-relaxed text-slate-400 text-center font-medium">
              本系統已對接 <b>Firebase Auth/Firestore</b> 安全數據庫，提供學生成績大綱與歷史心得聚合查閱。
            </p>

            {/* Admin permissions summary box */}
            <div className="bg-slate-950/80 border border-slate-850 rounded-2xl p-4.5 space-y-3 text-[11px] leading-relaxed select-none">
              <p className="font-bold text-amber-400 flex items-center gap-1">
                🔒 權限與系統設定規則
              </p>
              <div className="space-y-1.5 text-slate-350">
                <p>
                  1. <b>預設系統管理員（TA）信箱：</b>
                  <span className="block font-mono text-slate-400 mt-1 pl-2.5 font-bold">
                    • samsam60215@gmail.com<br />
                    • yifenchiang4@gmail.com<br />
                    • cello08040413@gmail.com
                  </span>
                </p>
                <p>
                  2. <b>其餘註冊 Google 帳號：</b><br />
                  首次登入後權限預設為「<b>狀態待審 (Pending)</b>」，需由上述管理員手動核備指派權限（<b>教師 / 家長 / 學生</b>）後方可解鎖訪問。
                </p>
              </div>
            </div>
          </div>

          {/* SSO trigger button */}
          <button
            onClick={loginWithGoogle}
            className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs tracking-wider transition-all shadow-md cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            以 Google 帳號登入系統
          </button>
        </div>

        <div className="text-center text-[10px] text-slate-500 max-w-sm mx-auto select-none">
          國立中央大學。通識及資工學群選課評價維護中心。
        </div>
      </div>
    );
  }

  // Handle unassigned / pending registrations
  if (profile?.role === "pending") {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-between text-slate-200 font-sans p-6">
        <div className="max-w-md mx-auto my-auto w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 text-center shadow-xl">
          <div className="w-16 h-16 bg-amber-950 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-900/40">
            <HelpCircle className="w-8 h-8 animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-white">👋 已成功以 Google 登入</h2>
            <p className="text-xs text-slate-400 font-mono">{user.email}</p>
          </div>
          <div className="text-xs leading-relaxed text-slate-300 bg-slate-950/60 p-5 rounded-2xl border border-slate-850 space-y-2">
            <p className="font-bold text-amber-400">⚠️ 帳號訪問角色待審核中</p>
            <p>
              您的帳戶目前權限為<b>（Pending）待分權狀態</b>。為了維護校園評論的真實性，請聯繫任一平台管理者指派權限（<b>教師 / 家長 / 學生</b>）後，即可解鎖進入！
            </p>
          </div>
          <button
            onClick={logout}
            className="w-full bg-slate-800 hover:bg-slate-755 text-slate-300 py-3 rounded-2xl font-bold text-xs hover:text-white transition-all cursor-pointer"
          >
            登出當前帳戶 (Sign Out)
          </button>
        </div>
        <div className="text-center text-[10px] text-slate-600 max-w-sm mx-auto">
          國立中央大學。111-113 學年度選課平台安全防衛機制。
        </div>
      </div>
    );
  }

  return (
    <div id="ncu-course-evaluation-app" className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-blue-100 selection:text-blue-900">
      {/* Upper Announcement Row */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 text-white text-[11px] py-1.5 px-4 text-center font-medium shadow-sm flex items-center justify-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
        <span>國立中央大學【中央選課心得 • 綜合點評平台】— 資料庫雲端 Firebase 安全防禦保護中！</span>
      </div>

      {/* Main Premium Navbar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Left Brand Area */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/15 shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-black text-slate-900 text-sm tracking-wide flex items-center gap-1">
                中央選課心得 <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-1.5 py-0.5 rounded font-extrabold uppercase">NCU HUB</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold">
                登入身份：
                <span className="font-bold underline text-slate-600">
                  {profile?.role === "admin" && "系統管理員 // TA"}
                  {profile?.role === "teacher" && "授課教授 // 老師"}
                  {profile?.role === "parent" && "關懷家長 // 讀者"}
                  {profile?.role === "student" && "中大學生 // Student"}
                </span>
              </p>
            </div>
          </div>

          {/* Center Navbar Roles Selector (Adapts dynamically to permissions) */}
          <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200/40">
            {/* 1. Only Student, Admin, Teacher, and Parents can see StudentView (Parents see read-only) */}
            <button
              onClick={() => setActiveRole("student")}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                activeRole === "student"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              學生探索
            </button>

            {/* 2. ONLY Admins / TAs can see Admin Workspace */}
            {profile?.role === "admin" && (
              <button
                onClick={() => setActiveRole("ta")}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  activeRole === "ta"
                    ? "bg-slate-900 text-slate-100 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                管理助教端
                {pendingReviews.length > 0 && (
                  <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold animate-pulse">
                    {pendingReviews.length}
                  </span>
                )}
              </button>
            )}

            {/* 3. Admins and Teachers can see Professor View */}
            {(profile?.role === "admin" || profile?.role === "teacher") && (
              <button
                onClick={() => setActiveRole("professor")}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  activeRole === "professor"
                    ? "bg-indigo-950 text-indigo-200 shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                開課主管/教授端
              </button>
            )}
          </div>

          {/* Right User Meta Account / Logout action */}
          <div className="flex items-center gap-3">
            {/* User profile identifier pill */}
            <div className="hidden md:flex items-center gap-2 bg-slate-50 pr-3 pl-1.5 py-1 rounded-full border border-slate-200/60">
              <img
                src={profile?.photoURL || user?.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&h=50&q=80"}
                alt={profile?.displayName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full border border-slate-200 object-cover"
              />
              <div className="text-[10px] text-right">
                <div className="font-bold text-slate-800 leading-none">{profile?.displayName}</div>
                <div className="text-[9px] text-slate-400 leading-none mt-0.5 font-mono">{user?.email}</div>
              </div>
            </div>

            <button
              onClick={() => setAiSidebarOpen(!aiSidebarOpen)}
              className={`px-3 py-2 text-xs font-bold border rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                aiSidebarOpen
                  ? "bg-blue-50 text-blue-600 border-blue-200"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              {aiSidebarOpen ? "收起 AI" : "展開 AI"}
            </button>

            <button
              onClick={logout}
              title="登出當前 Google 帳戶"
              className="p-2 border border-red-100 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main content grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`grid grid-cols-1 ${aiSidebarOpen ? "lg:grid-cols-4" : ""} gap-8 items-start`}>
          {/* Main workspace container (3/4 width if AI assistant open) */}
          <div className={aiSidebarOpen ? "lg:col-span-3 space-y-6" : "space-y-6"}>
            
            {/* Quick Demonstration Helper Alert Box */}
            <div className="bg-indigo-50/80 rounded-2xl p-4 md:p-5 border border-indigo-100/60 shadow-sm flex items-start gap-4 select-none">
              <div className="w-10 h-10 bg-indigo-100/80 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="text-xs space-y-1">
                <h4 className="font-extrabold text-slate-900 text-sm">💡 雲端資料庫（Firebase Firestore）閉環聯防啟動</h4>
                <p className="text-slate-600 leading-relaxed font-semibold">
                  系統已完全綁定雲端 Firebase。您可以依據您的目前分配角色體驗下列流程：
                </p>
                <ol className="list-decimal list-inside space-y-0.5 text-slate-500 pl-1 mt-1 font-medium">
                  <li><b>學生成員：</b>可在【學生探索】填寫真實或匿名心得提交，資料會立刻寫入火牆（Firestore）待審隊列。</li>
                  <li><b>排班助教（Admin）：</b>可在【管理助教端】進行心得覆核审批、登記歷屆備忘指南，或進入「帳號權限管理」為其他連線用戶指派角色！</li>
                  <li><b>授課教授：</b>可進駐【開課主管端】實時觀察各科改進雷達圖，數據全部為即時連網計算！</li>
                </ol>
              </div>
            </div>

            {/* Render selected workspace view */}
            {activeRole === "student" && (
              <StudentView
                courses={courses}
                reviews={reviews}
                onAddReview={handleAddReview}
                selectedCourseFromOutside={selectedCourseFromOutside}
                setSelectedCourseFromOutside={setSelectedCourseFromOutside}
                isReadOnly={profile?.role === "parent"}
              />
            )}

            {activeRole === "ta" && profile?.role === "admin" && (
              <AdminView
                courses={courses}
                pendingReviews={pendingReviews}
                onApproveReview={handleApproveReview}
                onRejectReview={handleRejectReview}
                handovers={handovers}
                onAddHandover={handleAddHandover}
                allUsers={allUsers}
                onUpdateUserRole={handleUpdateUserRole}
                onUpdateCourse={handleUpdateCourse}
              />
            )}

            {activeRole === "professor" && (profile?.role === "admin" || profile?.role === "teacher") && (
              <ProfessorView
                courses={courses}
                reviews={reviews}
              />
            )}
          </div>

          {/* AI Advisor Panel (1/4 width sidebar) */}
          {aiSidebarOpen && (
            <div className="lg:col-span-1 space-y-4">
              <AIAdvisor onSuggestSelect={handleSuggestSelect} />
            </div>
          )}
        </div>
      </main>

      {/* Aesthetic footer details */}
      <footer className="bg-white border-t border-slate-100 py-8 mt-18">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-400 space-y-1">
          <p>© 2026 國立中央大學。中央選課心得 • 綜合點評傳承平台。</p>
          <p>共同守護校內學群對照體系 | 指導教授：黃漢文博士 | 通識及資工學科聯盟 TAs 室協作開發</p>
        </div>
      </footer>
    </div>
  );
}
