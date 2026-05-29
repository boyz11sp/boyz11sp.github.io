import React, { useState } from "react";
import { Search, RotateCcw, Award, CheckCircle, HelpCircle, BookOpen, AlertTriangle, Scale, Plus, Trash2, Calendar, ClipboardList, PenTool, Check, Star } from "lucide-react";
import { Course, Review } from "../types";

interface StudentViewProps {
  courses: Course[];
  reviews: Review[];
  onAddReview: (newReview: Review) => void;
  selectedCourseFromOutside: string | null;
  setSelectedCourseFromOutside: (name: string | null) => void;
  isReadOnly?: boolean;
}

export default function StudentView({
  courses,
  reviews,
  onAddReview,
  selectedCourseFromOutside,
  setSelectedCourseFromOutside,
  isReadOnly = false
}: StudentViewProps) {
  // Navigation tabs of Student workspace
  const [studentTab, setStudentTab] = useState<"search" | "compare" | "timetable" | "submit font">("search");

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSemester, setSelectedSemester] = useState<string>("all");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedHomework, setSelectedHomework] = useState<string[]>([]);
  const [selectedExams, setSelectedExams] = useState<string[]>([]);
  const [maxDifficulty, setMaxDifficulty] = useState<number>(5);
  const [minSweetness, setMinSweetness] = useState<number>(1);

  // Interaction Details Modal States
  const [viewedCourseSyllabus, setViewedCourseSyllabus] = useState<Course | null>(null);
  const [viewedCourseReviews, setViewedCourseReviews] = useState<Course | null>(null);

  // Submit Review Form States
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [newReviewCourseId, setNewReviewCourseId] = useState("");
  const [newReviewSubmitter, setNewReviewSubmitter] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewSweetness, setNewReviewSweetness] = useState(5);
  const [newReviewDifficulty, setNewReviewDifficulty] = useState(2);
  const [newReviewHomework, setNewReviewHomework] = useState<"很少" | "適中" | "很多">("適中");
  const [newReviewExams, setNewReviewExams] = useState<string[]>([]);
  const [newReviewContent, setNewReviewContent] = useState("");
  const [newReviewVerified, setNewReviewVerified] = useState<"verified" | "anonymous" | "none">("verified");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Compare List States
  const [compareList, setCompareList] = useState<Course[]>([]);

  // Timetable simulator states
  // We represent slots as "W1" to "W5" (Mon-Fri) combined with period index (1 to 8)
  // Each course is assigned a simulated slot based on ID to avoid empty grids
  const [timetabledCourses, setTimetabledCourses] = useState<Course[]>([]);
  const [timetableConflicts, setTimetableConflicts] = useState<string[]>([]);

  // Calculate simulated slots for displaying timetable
  const mapCourseToSlots = (courseId: string): { day: number; periods: number[] } => {
    // Generate deterministic schedule based on last digits
    const lastDigit = parseInt(courseId.slice(-1)) || 3;
    const day = (lastDigit % 5) + 1; // 1-5 (Mon-Fri)
    const startPeriod = (lastDigit % 4) + 1; // 1-5
    return {
      day,
      periods: [startPeriod, startPeriod + 1]
    };
  };

  const getDayName = (dayIndex: number) => {
    const days = ["星期一 (Mon)", "星期二 (Tue)", "星期三 (Wed)", "星期四 (Thu)", "星期五 (Fri)"];
    return days[dayIndex - 1];
  };

  const handleToggleTimetable = (course: Course) => {
    const inTimetable = timetabledCourses.some(c => c.id === course.id);
    if (inTimetable) {
      setTimetabledCourses(prev => prev.filter(c => c.id !== course.id));
      // Re-evaluate conflicts
      recalculateConflicts(timetabledCourses.filter(c => c.id !== course.id));
    } else {
      const newSchedule = [...timetabledCourses, course];
      setTimetabledCourses(newSchedule);
      recalculateConflicts(newSchedule);
    }
  };

  const recalculateConflicts = (currentList: Course[]) => {
    const slotMap: { [slot: string]: string[] } = {};
    const conflicts: string[] = [];

    currentList.forEach(c => {
      const { day, periods } = mapCourseToSlots(c.id);
      periods.forEach(p => {
        const slotKey = `${day}-${p}`;
        if (!slotMap[slotKey]) {
          slotMap[slotKey] = [];
        }
        slotMap[slotKey].push(c.name);
        if (slotMap[slotKey].length > 1) {
          conflicts.push(`時段「星期${["一", "二", "三", "四", "五"][day - 1]}第 ${p} 節」發生時段重疊：${slotMap[slotKey].join(" 與 ")}`);
        }
      });
    });

    setTimetableConflicts(conflicts);
  };

  // Helper toggle categories
  const handleToggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleToggleHomework = (hw: string) => {
    setSelectedHomework(prev =>
      prev.includes(hw) ? prev.filter(h => h !== hw) : [...prev, hw]
    );
  };

  const handleToggleExam = (ex: string) => {
    setSelectedExams(prev =>
      prev.includes(ex) ? prev.filter(e => e !== ex) : [...prev, ex]
    );
  };

  // Reset Filters logic
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedSemester("all");
    setSelectedCategories([]);
    setSelectedHomework([]);
    setSelectedExams([]);
    setMaxDifficulty(5);
    setMinSweetness(1);
    setSelectedCourseFromOutside(null);
  };

  // Filter application
  const filteredCourses = courses.filter((course) => {
    // Check search query against course name, prof, id, description
    const q = searchQuery.toLowerCase().trim() || (selectedCourseFromOutside ? selectedCourseFromOutside.toLowerCase() : "");
    const matchesSearch =
      course.name.toLowerCase().includes(q) ||
      course.id.includes(q) ||
      course.professor.toLowerCase().includes(q) ||
      course.description.toLowerCase().includes(q);

    // Semester filter
    const matchesSemester = selectedSemester === "all" || course.semester === selectedSemester;

    // Category check
    const matchesCategory =
      selectedCategories.length === 0 || selectedCategories.includes(course.category);

    // Homework volume
    const matchesHomework =
      selectedHomework.length === 0 || selectedHomework.includes(course.homework);

    // Exam methods: checks if any selected exam is listed in the course exams list
    const matchesExams =
      selectedExams.length === 0 ||
      selectedExams.some((e) => course.exams.includes(e));

    // Hard metrics sliders
    const matchesDifficulty = course.difficulty <= maxDifficulty;
    const matchesSweetness = course.sweetness >= minSweetness;

    return matchesSearch && matchesSemester && matchesCategory && matchesHomework && matchesExams && matchesDifficulty && matchesSweetness;
  });

  // Approved reviews for viewed course
  const getCourseReviews = (courseId: string) => {
    return reviews.filter(r => r.courseId === courseId && r.status === "approved");
  };

  // Compare handling
  const handleToggleCompare = (course: Course) => {
    const exists = compareList.some(c => c.id === course.id);
    if (exists) {
      setCompareList(prev => prev.filter(c => c.id !== course.id));
    } else {
      if (compareList.length >= 3) {
        alert("最多只能選 3 門課程進行 side-by-side 交叉對比！");
        return;
      }
      setCompareList(prev => [...prev, course]);
    }
  };

  // Submission handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewCourseId || !newReviewContent.trim() || !newReviewSubmitter.trim()) {
      alert("請填寫所有必要欄位（包含修課代碼、真實心得心得內容與您的稱呼）！");
      return;
    }

    const linkedCourse = courses.find(c => c.id === newReviewCourseId);
    if (!linkedCourse) {
      alert("未找到該課程代碼，請重新選擇有效的課程。");
      return;
    }

    const reviewToSubmit: Review = {
      id: `rev-sub-${Date.now()}`,
      courseId: linkedCourse.id,
      courseName: linkedCourse.name,
      submitter: newReviewSubmitter,
      rating: newReviewRating,
      sweetness: newReviewSweetness,
      difficulty: newReviewDifficulty,
      homeworkAmount: newReviewHomework,
      examTypes: newReviewExams,
      content: newReviewContent,
      verified: newReviewVerified,
      timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "pending" // Sent to admin review queue
    };

    onAddReview(reviewToSubmit);
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setShowSubmitModal(false);
      // Clean states
      setNewReviewCourseId("");
      setNewReviewContent("");
      setNewReviewSubmitter("");
      setNewReviewExams([]);
    }, 2000);
  };

  return (
    <div id="student-view-container" className="space-y-6">
      {/* Student View Options Header bar */}
      <div className="bg-white rounded-xl border border-slate-100 p-1.5 flex flex-wrap gap-2 shadow-sm justify-between items-center">
        <div className="flex gap-1">
          <button
            onClick={() => setStudentTab("search")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              studentTab === "search"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            中大課程探索與評價
          </button>
          <button
            onClick={() => setStudentTab("compare")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              studentTab === "compare"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            課程交叉對比表 ({compareList.length}/3)
          </button>
          <button
            onClick={() => setStudentTab("timetable")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              studentTab === "timetable"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            排課與同堂模擬課表 ({timetabledCourses.length})
          </button>
        </div>

        {isReadOnly ? (
          <div className="bg-amber-50 text-amber-700 border border-amber-200/50 rounded-lg px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 shadow-sm">
            <span>👪 家長唯讀瀏覽模式</span>
          </div>
        ) : (
          <button
            onClick={() => {
              setNewReviewCourseId(courses[0]?.id || "");
              setShowSubmitModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 shadow-sm"
          >
            <PenTool className="w-3.5 h-3.5" />
            撰寫並提交修課心得
          </button>
        )}
      </div>

      {studentTab === "search" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Left Filter Sidebar */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-100 p-5 space-y-6 shadow-sm">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-slate-800 text-sm tracking-wide flex items-center gap-1">
                <ClipboardList className="w-4 h-4 text-blue-600" />
                課程篩選與搜尋
              </h4>
              <button
                onClick={handleResetFilters}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-all"
              >
                <RotateCcw className="w-3 h-3" /> 重設
              </button>
            </div>

            {selectedCourseFromOutside && (
              <div className="bg-amber-50 rounded-lg p-2.5 border border-amber-100 flex items-center justify-between text-xs text-amber-800">
                <span className="font-semibold">鎖定關鍵字：{selectedCourseFromOutside}</span>
                <button
                  className="font-bold hover:text-red-500"
                  onClick={() => setSelectedCourseFromOutside(null)}
                >
                  X
                </button>
              </div>
            )}

            {/* Semester Selection */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                學年季度
              </label>
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 outline-none focus:border-blue-500 transition-all font-medium"
              >
                <option value="all">所有學年度與學期對照</option>
                <option value="112下">112學年度 下學期 (112下)</option>
                <option value="112上">112學年度 上學期 (112上)</option>
                <option value="111下">111學年度 下學期 (111下)</option>
                <option value="111上">111學年度 上學期 (111上)</option>
              </select>
            </div>

            {/* Academic Class Category checkbox list */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                類別篩選
              </label>
              <div className="flex flex-wrap gap-1.5">
                {["專業", "通識", "實驗", "體育"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleToggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      selectedCategories.includes(cat)
                        ? "bg-blue-500 text-white shadow-sm"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Homework Volume multi-select */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                作業負擔多寡 (複選)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {["很少", "適中", "很多"].map((hw) => (
                  <button
                    key={hw}
                    onClick={() => handleToggleHomework(hw)}
                    className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      selectedHomework.includes(hw)
                        ? "bg-slate-800 text-white"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {hw}
                  </button>
                ))}
              </div>
            </div>

            {/* Exam types pills */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                考試與考核方式
              </label>
              <div className="flex flex-wrap gap-1.5">
                {["筆試", "報告", "專題", "小考"].map((ex) => (
                  <button
                    key={ex}
                    onClick={() => handleToggleExam(ex)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-all ${
                      selectedExams.includes(ex)
                        ? "bg-indigo-600 text-white"
                        : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty maximum slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[11px] md:text-xs">
                <span className="font-bold text-slate-500 uppercase">難度硬度上限</span>
                <span className="font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                  ★ {maxDifficulty} (地獄)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={maxDifficulty}
                onChange={(e) => setMaxDifficulty(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>1 (極涼)</span>
                <span>3 (一般)</span>
                <span>5 (極硬學術)</span>
              </div>
            </div>

            {/* Sweetness minimum slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[11px] md:text-xs">
                <span className="font-bold text-slate-500 uppercase">給分甜度下限</span>
                <span className="font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                  ★ {minSweetness} (甜度)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={minSweetness}
                onChange={(e) => setMinSweetness(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>1 (精算嚴阻)</span>
                <span>3 (給分合適)</span>
                <span>5 (甜如布丁)</span>
              </div>
            </div>
          </div>

          {/* Right course grid container */}
          <div className="lg:col-span-3 space-y-4">
            {/* Top Search bar inside grid */}
            <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute text-slate-400 left-3 top-3.5" />
                <input
                  type="text"
                  placeholder="輸入課程名稱、代碼、教授或關鍵關鍵字（例如：機器學習、通識、手刻、王老師）..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs md:text-sm bg-slate-50 text-slate-800 border-none rounded-xl pl-9 pr-3 py-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-3 rounded-xl cursor-default shadow-sm transition-all flex items-center gap-1.5 shrink-0">
                搜尋 &rarr;
              </button>
            </div>

            <div className="flex items-center justify-between px-1">
              <h3 className="font-bold text-xs text-slate-400 uppercase tracking-widest">
                搜尋結果 ({filteredCourses.length} 門課程)
              </h3>
              <div className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-blue-500" />系統審核標章：可信度極高
              </div>
            </div>

            {/* Courses items rendering */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCourses.map((course) => {
                const verifiedReviews = getCourseReviews(course.id);
                const isCompared = compareList.some(c => c.id === course.id);
                const isTimetabled = timetabledCourses.some(c => c.id === course.id);

                return (
                  <div
                    key={course.id}
                    className="bg-white rounded-2xl border border-slate-100 hover:border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                  >
                    <div>
                      {/* Top Meta info tag */}
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            course.category === "專業"
                              ? "bg-blue-50 text-blue-700 border border-blue-100"
                              : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                          }`}>
                            {course.category}
                          </span>
                          <span className="text-slate-400 text-[10px] font-bold">
                            {course.semester} • {course.credits} 學分
                          </span>
                        </div>

                        {/* Verified badge */}
                        <div className="flex items-center gap-1 bg-sky-50 text-sky-700 text-[9px] font-bold px-2 py-0.5 rounded-full border border-sky-100">
                          <CheckCircle className="w-2.5 h-2.5" /> 修課驗證已啟用
                        </div>
                      </div>

                      {/* Title block */}
                      <div className="mt-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                            {course.name}
                          </h4>
                          {course.englishTaught && (
                            <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                              全英
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-1">
                          教授：{course.professor} | 課程代碼：<span className="font-mono text-[11px] font-bold bg-slate-50 text-slate-600 px-1 rounded">{course.id}</span>
                        </p>
                      </div>

                      {/* Display Overall score rating stars */}
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <div className="flex text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= Math.round(course.rating) ? "fill-amber-400" : "text-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-slate-600">
                          {course.rating.toFixed(1)} / 5.0
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          ({verifiedReviews.length} 篇 verified 心得)
                        </span>
                      </div>

                      {/* Workload meters */}
                      <div className="mt-4 bg-slate-50 rounded-xl p-3 space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 text-[10px] font-semibold">給分甜度</span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((bar) => (
                              <div
                                key={bar}
                                className={`w-3.5 h-1.5 rounded-sm ${
                                  bar <= course.sweetness ? "bg-amber-400" : "bg-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 text-[10px] font-semibold">課堂硬度負擔</span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((bar) => (
                              <div
                                key={bar}
                                className={`w-3.5 h-1.5 rounded-sm ${
                                  bar <= course.difficulty ? "bg-red-500" : "bg-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium pt-1 border-t border-slate-200/50">
                          <span>作業：<b className="text-slate-700">{course.homework}</b></span>
                          <span className="truncate">考試：<b className="text-slate-700">{course.exams.join("、")}</b></span>
                        </div>
                      </div>
                    </div>

                    {/* Button triggers */}
                    <div className="pt-3 border-t border-slate-100 flex gap-1.5 flex-wrap">
                      <button
                        onClick={() => setViewedCourseSyllabus(course)}
                        className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-[11px] py-2 rounded-xl text-center cursor-pointer transition-colors flex items-center justify-center gap-1"
                      >
                        <BookOpen className="w-3 h-3" /> 進度大綱
                      </button>
                      <button
                        onClick={() => setViewedCourseReviews(course)}
                        className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-[11px] py-2 rounded-xl text-center cursor-pointer transition-colors flex items-center justify-center gap-1"
                      >
                        <ClipboardList className="w-3 h-3" /> 完整心得
                      </button>

                      {/* Tool selection toggles */}
                      <button
                        onClick={() => handleToggleCompare(course)}
                        title={isCompared ? "取消對比" : "加入對比"}
                        className={`p-2 rounded-xl transition-all scale-95 border ${
                          isCompared
                            ? "bg-slate-800 text-white border-slate-800"
                            : "bg-white text-slate-500 hover:text-blue-600 border-slate-200"
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleToggleTimetable(course)}
                        title={isTimetabled ? "自課表移除" : "排入擬定課表"}
                        className={`p-2 rounded-xl transition-all scale-95 border ${
                          isTimetabled
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-slate-500 hover:text-emerald-600 border-slate-200"
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredCourses.length === 0 && (
                <div className="col-span-1 md:col-span-2 bg-slate-50 border border-dashed border-slate-200 p-12 text-center rounded-2xl">
                  <p className="text-sm text-slate-500 font-medium">沒有找到符合目前篩選條件的 NCU 課程。</p>
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-blue-600 font-semibold underline mt-2 hover:text-blue-800 cursor-pointer"
                  >
                    重設所有篩選器
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compare Tab panel */}
      {studentTab === "compare" && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">課程對比交叉表</h3>
              <p className="text-xs text-slate-500">同時對比 2-3 堂核心學分課程，幫助您解鎖更合適的選課策略。</p>
            </div>
            {compareList.length > 0 && (
              <button
                onClick={() => setCompareList([])}
                className="text-xs text-red-500 hover:text-red-700 font-bold transition-all"
              >
                清空比較清單
              </button>
            )}
          </div>

          {compareList.length === 0 ? (
            <div className="border border-dashed border-slate-200 p-12 text-center rounded-xl space-y-3">
              <Scale className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-semibold">比較清單尚無選入課程</p>
              <p className="text-[11px] text-slate-400">您可以前往「課程探索與評價」將感興趣的課程點選「對比」按鈕加入。</p>
              <button
                onClick={() => setStudentTab("search")}
                className="bg-blue-600 text-white text-xs px-4 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all cursor-pointer"
              >
                去學術搜尋頁加入
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider uppercase border-b border-slate-100">
                    <th className="py-3 px-4 font-bold">指標與屬性對照</th>
                    {compareList.map((c) => (
                      <th key={c.id} className="py-3 px-4 font-bold border-l border-slate-100">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 text-sm block">{c.name}</span>
                          <button
                            onClick={() => handleToggleCompare(c)}
                            className="text-red-400 hover:text-red-600"
                          >
                            移除
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 block font-normal mt-0.5">{c.professor} | {c.id}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">學期學分</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-medium">
                        {c.semester} • {c.credits} 學分
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">領域類別</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-bold">
                        {c.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">綜合評分</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100">
                        <span className="font-bold text-amber-500">★ {c.rating.toFixed(2)}</span> / 5.0
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">給分甜度 (1-5)</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-extrabold text-amber-600">
                        {c.sweetness} / 5 {"★".repeat(c.sweetness)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">考核硬度 (1-5)</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-extrabold text-red-600">
                        {c.difficulty} / 5 {"★".repeat(c.difficulty)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">平時作業量</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-bold">
                        {c.homework}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">考試方式</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-medium text-slate-600">
                        {c.exams.join("、")}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">歷年平均級距</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 font-bold text-sky-700 bg-sky-50/40">
                        {c.gradeLetter}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-500">關鍵特色大綱</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-4 border-l border-slate-100 leading-relaxed text-slate-600 max-w-xs text-[11px]">
                        {c.description}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Timetable tab panel */}
      {studentTab === "timetable" && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center pr-2 flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-1">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-lg">排課與衝堂模擬系統</h3>
              </div>
              <p className="text-xs text-slate-500">自主編排這學期擬排課程，系統將自動偵測時段衝突雷區、計算擬排總學學分。</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTimetabledCourses([])}
                className="text-xs text-slate-500 hover:text-red-500 font-bold py-1.5 px-3 rounded-lg border border-slate-100 transition-all cursor-pointer"
              >
                重設擬排課表
              </button>
              <button
                onClick={() => alert("成功編排！此模擬課表已被鎖定，您可以將課表導出或進行 NCU 校內系統登記選課對照。")}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1.5 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
              >
                導出模擬選課對照表
              </button>
            </div>
          </div>

          <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-100/60 flex items-center justify-between text-xs text-blue-800">
            <div>
              <span className="font-bold">✨ 目前課表數據：</span>
              已擬排 <b className="text-blue-700">{timetabledCourses.length}</b> 門課程，累計學分數大計：
              <b className="text-blue-700"> {timetabledCourses.reduce((sum, c) => sum + c.credits, 0)} </b> 學分。
            </div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase">NCU Mock Timetable</span>
          </div>

          {/* Timetable Conflicts Alerts */}
          {timetableConflicts.length > 0 && (
            <div className="bg-red-50 border border-red-100/70 rounded-xl p-4 text-xs text-red-800 space-y-2">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                偵測到時段衝突防禦警報：
              </div>
              <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
                {timetableConflicts.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Core Table Grid layout */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left selector */}
            <div className="lg:col-span-1 space-y-3">
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-widest pl-1">擬排課程清冊</h4>
              <div className="space-y-2">
                {timetabledCourses.map((c) => {
                  const { day, periods } = mapCourseToSlots(c.id);
                  return (
                    <div key={c.id} className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          {getDayName(day)} 第 {periods.join(",")} 節 ({c.credits} 學分)
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleTimetable(c)}
                        className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
                {timetabledCourses.length === 0 && (
                  <p className="text-slate-400 text-xs text-center border border-dashed border-slate-100 p-8 rounded-xl leading-relaxed">
                    尚未將任何課程加入「擬排課表」中。您可以返回探索頁，點選卡片右下角的加號 <b>+</b> 快速排課。
                  </p>
                )}
              </div>
            </div>

            {/* Timetable Grid rendering */}
            <div className="lg:col-span-3 overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-center text-xs text-slate-700 min-w-[500px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px] font-bold">
                    <th className="py-2 px-3 font-bold border-r border-slate-100">節次/時間</th>
                    {["星期一 (Mon)", "星期二 (Tue)", "星期三 (Wed)", "星期四 (Thu)", "星期五 (Fri)"].map((d, i) => (
                      <th key={i} className="py-2 px-3 font-bold border-r border-slate-100">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((period) => (
                    <tr key={period}>
                      <td className="py-3 px-3 font-bold bg-slate-50 border-r border-slate-100 text-slate-600 text-[10px]">
                        第 {period} 節
                        <span className="block text-[8px] text-slate-400 font-normal">
                          {["08:00", "09:00", "10:00", "11:00", "13:30", "14:30", "15:30", "16:30"][period - 1]}
                        </span>
                      </td>

                      {[1, 2, 3, 4, 5].map((day) => {
                        // Find matching course for this day and period
                        const matched = timetabledCourses.filter((course) => {
                          const sched = mapCourseToSlots(course.id);
                          return sched.day === day && sched.periods.includes(period);
                        });

                        return (
                          <td
                            key={day}
                            className={`p-1 border-r border-slate-100 min-h-[50px] relative ${
                              matched.length > 1
                                ? "bg-red-50 text-red-800"
                                : matched.length === 1
                                ? "bg-blue-50 text-blue-800 font-semibold"
                                : "hover:bg-slate-50/50"
                            }`}
                          >
                            {matched.length > 1 ? (
                              <div className="space-y-1 p-1">
                                <div className="text-[10px] font-bold text-red-700 flex items-center justify-center gap-0.5">
                                  <AlertTriangle className="w-3 h-3 text-red-600" />
                                  衝堂衝突！
                                </div>
                                <div className="text-[9px] text-slate-600 leading-tight">
                                  {matched.map(m => m.name).join(" / ")}
                                </div>
                              </div>
                            ) : matched.length === 1 ? (
                              <div className="p-1 rounded bg-blue-100/50 border border-blue-200/40 shadow-sm">
                                <span className="text-[11px] block text-blue-900 leading-tight font-bold">{matched[0].name}</span>
                                <span className="text-[9px] block text-blue-500 font-normal mt-0.5">{matched[0].professor} | {matched[0].id}</span>
                              </div>
                            ) : (
                              <span className="text-slate-200 text-[8px]">空</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Viewed Course Syllabus Modal window */}
      {viewedCourseSyllabus && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto flex flex-col justify-between shadow-2xl border border-slate-100">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
              <div>
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">
                  {viewedCourseSyllabus.category} • {viewedCourseSyllabus.credits}學分
                </span>
                <h3 className="font-bold text-slate-900 text-lg mt-1">{viewedCourseSyllabus.name}</h3>
                <p className="text-xs text-slate-500">授課老師：{viewedCourseSyllabus.professor} | 學術代碼：{viewedCourseSyllabus.id}</p>
              </div>
              <button
                onClick={() => setViewedCourseSyllabus(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm cursor-pointer transition-all"
              >
                X
              </button>
            </div>

            {/* Body contents */}
            <div className="p-6 space-y-5 overflow-y-auto">
              <div>
                <h4 className="font-bold text-slate-900 text-sm border-b pb-1">課程核心概述</h4>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">{viewedCourseSyllabus.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm border-b pb-1">每週授課大綱與進度對照</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3 text-xs text-slate-600">
                  {viewedCourseSyllabus.weeklySchedule?.map((sched, index) => (
                    <div key={index} className="bg-slate-50 p-2 rounded border border-slate-100 font-medium">
                      {sched}
                    </div>
                  ))}
                </div>
              </div>

              {/* Reference documents section */}
              {viewedCourseSyllabus.referenceFiles && viewedCourseSyllabus.referenceFiles.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 text-sm border-b pb-1">課程參考文件與大綱附檔</h4>
                  <div className="mt-3 space-y-2">
                    {viewedCourseSyllabus.referenceFiles.map((file, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-blue-50/40 p-2.5 rounded-lg border border-blue-100">
                        <span className="text-xs text-blue-800 font-medium flex items-center gap-1.5">
                          📄 {file}
                        </span>
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            alert(`正在從中大安全儲存雲讀取檔案《${file}》之下載點...`);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-md transition-all shadow-sm shrink-0"
                        >
                          下載 PDF
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setViewedCourseSyllabus(null)}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-5 py-2 rounded-xl cursor-pointer"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Viewed Course Reviews modal window */}
      {viewedCourseReviews && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto flex flex-col justify-between shadow-2xl border border-slate-100">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
              <div>
                <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">
                  中大課程心得專區
                </span>
                <h3 className="font-bold text-slate-900 text-lg mt-1">{viewedCourseReviews.name} — 心得總表</h3>
                <p className="text-xs text-slate-500">
                  目前已有 <b>{getCourseReviews(viewedCourseReviews.id).length}</b> 筆通過學籍核准與防制垃圾過濾的心得
                </p>
              </div>
              <button
                onClick={() => setViewedCourseReviews(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm cursor-pointer transition-all"
              >
                X
              </button>
            </div>

            {/* Reviews container */}
            <div className="p-6 space-y-4 overflow-y-auto">
              {getCourseReviews(viewedCourseReviews.id).map((r) => (
                <div key={r.id} className="bg-slate-50/50 border border-slate-150 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-slate-800 text-xs">{r.submitter}</span>
                      <p className="text-[10px] text-slate-400 font-medium">{r.timestamp}</p>
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <span className="text-[10px] text-amber-600 bg-amber-50 font-bold px-2 py-0.5 rounded">
                        甜：{r.sweetness}/5
                      </span>
                      <span className="text-[10px] text-red-600 bg-red-50 font-bold px-2 py-0.5 rounded">
                        硬：{r.difficulty}/5
                      </span>
                      {r.verified === "verified" && (
                        <span className="text-[9px] text-emerald-700 bg-emerald-50 border border-emerald-100 font-bold px-2 py-0.5 rounded">
                          ✔ 經真實學籍驗證
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-serif whitespace-pre-wrap bg-white/60 p-3 rounded-lg border border-slate-100">
                    {r.content}
                  </p>

                  <div className="text-[10px] text-slate-500 font-medium flex gap-3">
                    <span>綜合滿意度：<b>⭐ {r.rating} / 5</b></span>
                    <span>考核對照：<b>{r.examTypes.join("、")}</b></span>
                    <span>作業：<b>{r.homeworkAmount}</b></span>
                  </div>
                </div>
              ))}

              {getCourseReviews(viewedCourseReviews.id).length === 0 && (
                <div className="text-center p-12 space-y-2">
                  <ClipboardList className="w-8 h-8 text-slate-350 mx-auto" />
                  <p className="text-xs text-slate-500 font-medium">目前尚無本學期的審核通過心得。</p>
                  <p className="text-[11px] text-slate-400">若您本學期有修這堂課，歡迎點擊右上角「撰寫心得」提交第一篇，經助教核准後還能賺取積分！</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
              <button
                onClick={() => setViewedCourseReviews(null)}
                className="bg-slate-850 hover:bg-slate-900 text-white font-bold text-xs px-5 py-2 rounded-xl cursor-pointer"
              >
                關閉心得小視窗
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Write and submit a review Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleFormSubmit}
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto flex flex-col justify-between shadow-2xl border border-slate-100 animate-slide-up"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-bold text-slate-900 text-base">撰寫並提交 NCU 修課心得</h3>
                <p className="text-xs text-slate-500">您發布的心得將會提交給本課通識助教審核，審核核准後將在平台上即時揭露。</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                X
              </button>
            </div>

            {/* Form body */}
            <div className="p-6 space-y-4 overflow-y-auto text-xs text-slate-700">
              {submitSuccess ? (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-6 rounded-xl text-center space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto animate-bounce" />
                  <h4 className="font-bold">心得提交成功！</h4>
                  <p className="text-xs">您的心得已順利傳遞給該課管理助教，我們將進行過濾與防廣告保護核准。</p>
                </div>
              ) : (
                <>
                  {/* Select course from available catalog */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">選擇對應課程 *</label>
                      <select
                        value={newReviewCourseId}
                        onChange={(e) => setNewReviewCourseId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.professor})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">您的稱呼 (例：林同學) *</label>
                      <input
                        type="text"
                        required
                        placeholder="例：吳同學 / 匿名中大人"
                        value={newReviewSubmitter}
                        onChange={(e) => setNewReviewSubmitter(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      />
                    </div>
                  </div>

                  {/* Stars settings */}
                  <div className="grid grid-cols-3 gap-4 bg-slate-50 p-3 rounded-xl">
                    <div className="space-y-1 text-center">
                      <label className="font-bold text-slate-600 block">綜合評價 (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        required
                        value={newReviewRating}
                        onChange={(e) => setNewReviewRating(Number(e.target.value))}
                        className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-center font-bold"
                      />
                    </div>
                    <div className="space-y-1 text-center">
                      <label className="font-bold text-slate-600 block">給分甜度 (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        required
                        value={newReviewSweetness}
                        onChange={(e) => setNewReviewSweetness(Number(e.target.value))}
                        className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-center font-bold text-amber-600"
                      />
                    </div>
                    <div className="space-y-1 text-center">
                      <label className="font-bold text-slate-600 block">考核硬度 (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        required
                        value={newReviewDifficulty}
                        onChange={(e) => setNewReviewDifficulty(Number(e.target.value))}
                        className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-center font-bold text-red-600"
                      />
                    </div>
                  </div>

                  {/* Homework amount and exams endured checkboxes */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-600 block">作業負擔量</label>
                      <div className="flex gap-2 mt-1">
                        {["很少", "適中", "很多"].map((opt) => (
                          <label key={opt} className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="radio"
                              name="h_work_r"
                              checked={newReviewHomework === opt}
                              onChange={() => setNewReviewHomework(opt as any)}
                              className="accent-slate-800"
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-600">面臨的考核方式 (複選)</label>
                      <div className="flex gap-2 flex-wrap mt-1">
                        {["筆試", "報告", "專題", "小考"].map((chk) => (
                          <label key={chk} className="flex items-center gap-1 cursor-pointer text-[11px]">
                            <input
                              type="checkbox"
                              checked={newReviewExams.includes(chk)}
                              onChange={(e) => {
                                if (e.target.checked) setNewReviewExams(prev => [...prev, chk]);
                                else setNewReviewExams(prev => prev.filter(p => p !== chk));
                              }}
                              className="accent-blue-600"
                            />
                            {chk}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Submission verification modes */}
                  <div className="space-y-1.5 p-3 rounded-xl bg-sky-50 border border-sky-100">
                    <label className="font-bold text-sky-800 block">修課學籍可信度驗證方式</label>
                    <div className="flex gap-4 mt-1">
                      <label className="flex items-center gap-1.5 cursor-pointer text-sky-900 font-semibold">
                        <input
                          type="radio"
                          name="verify_mode"
                          checked={newReviewVerified === "verified"}
                          onChange={() => setNewReviewVerified("verified")}
                          className="accent-sky-700"
                        />
                        中大 Portal 學籍連動驗證 (推薦：可信度最高，顯示驗證標籤)
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-sky-900 font-semibold">
                        <input
                          type="radio"
                          name="verify_mode"
                          checked={newReviewVerified === "anonymous"}
                          onChange={() => setNewReviewVerified("anonymous")}
                          className="accent-sky-700"
                        />
                        匿名驗證提交 (顯示為匿名提交)
                      </label>
                    </div>
                  </div>

                  {/* Content review textbox */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600">真實修課心得/建議/避雷針 *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="請書寫一至兩段真實的修課經歷。例：手刻 Numpy 神經網路卡關、陳老師上課非常風趣不需要基礎等。請避免惡意挑釁、純發洩廣告與不實言論..."
                      value={newReviewContent}
                      onChange={(e) => setNewReviewContent(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Form actions */}
            {!submitSuccess && (
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2 rounded-xl cursor-pointer shadow-sm"
                >
                  提報送審心得
                </button>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
