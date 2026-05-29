import { Course, Review, DictTerm, HandoverDoc } from "./types";

export const initialCourses: Course[] = [
  {
    id: "113102205",
    name: "機器學習",
    professor: "黃漢文",
    semester: "112下",
    category: "專業",
    rating: 4.2,
    sweetness: 3,
    difficulty: 5,
    homework: "很多",
    exams: ["專題", "報告"],
    englishTaught: false,
    credits: 3,
    gradeLetter: "GPA A-",
    description: "本課程旨在介紹機器學習的核心概念與實務應用，內容包含監督式學習（線性回歸、支持向量機、神經網路）與非監督式學習（分群、PCA）。課程強調手寫與核心代數推導，藉由密集程式作業手刻模型，協助學生打下堅實的AI技術素養。",
    weeklySchedule: [
      "W1: 課程簡介與機器學習概述",
      "W2: 監督式學習與線性回歸 (Linear Regression)",
      "W3: 羅吉斯回歸與梯度下降法演算法優化",
      "W4: 支持向量機 (SVM) 與核函數最大邊界分類面",
      "W5: 多層感知器 (MLP) 基本結構與架構設計",
      "W6: 梯度反向傳播手算推導與 Numpy 程式實踐",
      "W7: 常見優化器 (Adam, SGD) 與 L1/L2 正則化",
      "W8: 卷積神經網路 (CNN) 於影像特徵擷取之機制",
      "W9: 期中專案提報 (Midterm Pitch)",
      "W10: 遞歸神經網路 (RNN) 與時間序列數據分析",
      "W11: 注意力機制 (Attention) 與 Transformer 架構探討",
      "W12: 非監督式學習：K-Means 分群演算法與階層式分群",
      "W13: 降維算法 (PCA, t-SNE) 與高維流形幾何結構",
      "W14: 生成模型簡介 (GAN, Diffusion 擴散模型原理)",
      "W15: 強化學習 (Reinforcement Learning) 概念與 Bellman 方程",
      "W16: 每週綜合心得與 AI 模型部署實戰交接",
      "W17: 經典研究論文研討分組簡報",
      "W18: 期末專案成果評測與Demo展演"
    ]
  },
  {
    id: "113501528",
    name: "心理學概論",
    professor: "王小明",
    semester: "112下",
    category: "通識",
    rating: 4.8,
    sweetness: 5,
    difficulty: 2,
    homework: "很少",
    exams: ["小考", "報告"],
    englishTaught: false,
    credits: 2,
    gradeLetter: "GPA A+",
    description: "本課程為通識領域的核心指標課程，帶領同學用科學方法探索人的內心世界。單元涵蓋大腦結構、感官知覺、記憶與遺忘、發展心理學、心智失調與臨床治療等，透過生活化的互動與情境討論，反思個人心智與集體現象。",
    weeklySchedule: [
      "W1: 心理學是什麼？科學心靈學研究方法介紹",
      "W2: 行為的生物學基礎：大腦神經元、皮質區定位",
      "W3: 感覺與知覺：大腦如何解構我們的視覺與聽覺世界",
      "W4: 意識與其狀態：睡眠階段、夢境解讀與多巴胺角色",
      "W5: 學習機制：古典制約（巴夫洛夫狗）與操作制約（白鼠箱）",
      "W6: 記憶的三階段模型：感官、短期與無限工作記憶機制",
      "W7: 認知與語言思維：定勢效應、決策偏差與框架效果",
      "W8: 智力與心智評量：IQ測驗利弊、多元智能指標",
      "W9: 期中課堂短評測 (現場作答)",
      "W10: 人類生命歷程發展：皮亞傑認知發展與Erikson社會階段",
      "W11: 動機與情緒：馬斯洛需求層次理論與認知評價說",
      "W12: 人格特質論：大五人格特質 (OCEAN) 與人格評估",
      "W13: 社會心理學：從眾行為、路西法效應與旁觀者效應",
      "W14: 壓力、健康與因應機制：焦慮適應與正念心理解碼",
      "W15: 心理異常症狀：憂鬱症、思覺失調症與強迫症成因",
      "W16: 心理諮商與治療流派：精神分析、認知行為治療 (CBT)",
      "W17: 校園期末分組專題：生活中的心理學實驗發表",
      "W18: 心理歷程期末回饋與同儕評估"
    ]
  },
  {
    id: "111103514",
    name: "Python程式設計",
    professor: "林大同",
    semester: "112上",
    category: "專業",
    rating: 4.5,
    sweetness: 4,
    difficulty: 2,
    homework: "很少",
    exams: ["筆試", "專題"],
    englishTaught: true,
    credits: 3,
    gradeLetter: "GPA A",
    description: "Designed for absolute beginners. This English-taught course covers Python syntax, standard variables, condition branch control, loops, lists, and directories. In the second half, students are introduced to Pandas, Numpy, data frames, and visualization tools to build a mini business-analytics project.",
    weeklySchedule: [
      "W1: Introduction to Coding & Python Environment Configuration",
      "W2: Data Types, Variables, Arithmetic Operators & I/O",
      "W3: Boolean Logic, Nested If-Else Statement, Control Flow",
      "W4: Definite and Indefinite Iterations: While loops & For loops",
      "W5: Functions, Parametric Arguments, Scope & Lambda Expressions",
      "W6: Core Data Structures I: Mutable Lists and Immutable Tuples",
      "W7: Core Data Structures II: High-performance Dictionaries & Sets",
      "W8: Error Handling and Debugging: Try-Except Blocks & Assertions",
      "W9: Midterm Practical Python Exam (Hands-on Online Coding Session)",
      "W10: File I/O operations & Structuring CSV and JSON files",
      "W11: Standard Library Imports, Math, Random & Datetime packages",
      "W12: Introduction to NumPy: Arrays, Slicing and Element-wise Math",
      "W13: Data Processing using Pandas: Structuring DataFrame Objects",
      "W14: Matplotlib & Seaborn: Visualizing trends, charts and analytics",
      "W15: Web Scraping Foundations: Parsing HTML with BeautifulSoup4",
      "W16: API Queries: Fetching weather and financial data into JSON",
      "W17: Class Structuring: Introduction to Object-Oriented Programming",
      "W18: Final Capstone Project Presentations and Interactive Demos"
    ]
  },
  {
    id: "112100874",
    name: "社會學入門",
    professor: "李文斌",
    semester: "112下",
    category: "通識",
    rating: 4.1,
    sweetness: 3,
    difficulty: 3,
    homework: "適中",
    exams: ["報告", "小考"],
    englishTaught: false,
    credits: 2,
    gradeLetter: "GPA B+",
    description: "本課程引難同學打破常識定見，開啟「社會學想像力」。探討結構與個人、階級不平等、性別角力、勞動與全球化等巨觀微觀議題。期盼同學學會以批判性、同理心的眼光，重新省視繁華世界背後的權力不平等與社會結構機制。",
    weeklySchedule: [
      "W1: 社會學想像力：脫離「理所當然」的日常框架",
      "W2: 研究方法：社會觀察、問卷設計與田野調查基本功",
      "W3: 文化與符號系統：象徵、霸權、次文化與流行風潮",
      "W4: 社會化與自我認同：庫里的鏡中自我與米德的主我/客我",
      "W5: 越軌、偏差行為與犯罪：標籤理論與結構緊張說",
      "W6: 社會階級與不平等：馬克思、韋伯的階級觀與當代差距",
      "W7: 性、性別與社會：建構主義、父權結構與酷兒理論",
      "W8: 種族、族群與多元文化結構：同化、偏見與制度性歧視",
      "W9: 期中讀書心得反思報告撰寫",
      "W10: 宗教、信仰與社會變遷：新教倫理與資本主義精神",
      "W11: 家庭與婚姻變遷：從傳統父權家族到多元伴侶形式",
      "W12: 現代工作與生計：科層制、理性化的鐵籠與科技疏離",
      "W13: 媒體與群眾社會：真假訊息的操弄與數位同溫層效應",
      "W14: 消費主義與日常物質：符號消費與商品拜物教",
      "W15: 性別、婚姻與親密關係：多元成家與家庭結構轉型",
      "W16: 勞動不平等與全球化：跨國移工與在地社會排斥",
      "W17: 社會運動、公民社會與國家：社會秩序與變遷機制",
      "W18: 期末分組田野調查成果展示與總結報告"
    ]
  },
  {
    id: "112501234",
    name: "音樂欣賞與靈魂共鳴",
    professor: "李哈利",
    semester: "112下",
    category: "通識",
    rating: 4.6,
    sweetness: 4,
    difficulty: 2,
    homework: "很少",
    exams: ["報告"],
    englishTaught: false,
    credits: 2,
    gradeLetter: "GPA A",
    description: "本課程引導同學欣賞世界古典音樂與現代配樂，一路從小提琴奏鳴曲上到當代電影 Hans Zimmer 配樂。每週現場演奏樂器講解，並要求撰寫兩篇音樂劇或現場演奏會聆聽心得，感受靈魂共鳴。",
    weeklySchedule: [
      "W1-W9: 巴洛克與古典浪漫派名曲解說",
      "W10-W18: 當代電影音樂設計與電子合成音軌欣賞"
    ]
  },
  {
    id: "CE7041",
    name: "土木工程精算與重力大刀",
    professor: "曾估勳",
    semester: "111下",
    category: "專業",
    rating: 3.5,
    sweetness: 1,
    difficulty: 5,
    homework: "很多",
    exams: ["筆試", "報告"],
    englishTaught: false,
    credits: 3,
    gradeLetter: "GPA C+",
    description: "大名鼎鼎的土木系硬核魔王課。包含高度密集的結構運算、非線性應力推導與大量力學公式，需要高度的心剪力與重力模型驗算，當人率較高，請同學做好心理準備！",
    weeklySchedule: [
      "W1-6: 材料與預力混凝土抗震算式",
      "W7-12: 三維重力平衡矩陣推導與限元解析",
      "W13-18: 校園擋土牆力學極限破壞應力報告"
    ]
  }
];

export const initialReviews: Review[] = [
  // Already approved reviews (can be searched on Student View)
  {
    id: "rev-001",
    courseId: "113102205",
    courseName: "機器學習",
    submitter: "李同學",
    rating: 4,
    sweetness: 3,
    difficulty: 5,
    homeworkAmount: "很多",
    examTypes: ["專題", "報告"],
    verified: "verified",
    content: "難歸難，但黃老師講解梯度反向傳播簡直神級清晰，親手扣出神經網路的數學模型後，對我的AI之路打下了超級紮實的底子，非常推薦勇於挑戰的同學！",
    timestamp: "2026-03-12 14:32",
    status: "approved"
  },
  {
    id: "rev-002",
    courseId: "113501528",
    courseName: "心理學概論",
    submitter: "趙同學",
    rating: 5,
    sweetness: 5,
    difficulty: 2,
    homeworkAmount: "很少",
    examTypes: ["報告"],
    verified: "verified",
    content: "這門通識簡直是荒漠中的綠洲！上課不僅能測試大腦的迷思，聽各式各樣的人類偏差行為也超級療癒，而且給分大方，甜到出汁！",
    timestamp: "2026-04-10 09:12",
    status: "approved"
  },
  {
    id: "rev-003",
    courseId: "111103514",
    courseName: "Python程式設計",
    submitter: "吳同學",
    rating: 4,
    sweetness: 4,
    difficulty: 2,
    homeworkAmount: "很少",
    examTypes: ["專題"],
    verified: "anonymous",
    content: "全英授課很友善，老師英文發音標準又有耐心。作業完全不搞惡意卡人，對於不具程式背景的商管外系同學而言，是一門絕佳的引路奇書。",
    timestamp: "2026-04-15 17:45",
    status: "approved"
  },

  // Pending reviews matching Screenshot 2 precisely!
  {
    id: "rev-pending-1",
    courseId: "113102205",
    courseName: "機器學習",
    submitter: "林同學",
    rating: 2,
    sweetness: 2,
    difficulty: 5,
    homeworkAmount: "很多",
    examTypes: ["專題", "報告"],
    verified: "verified",
    content: "雖然想學機器學習，但這課的程式作業太難了，基本上是用原生 Numpy 手刻 Neural Network 的反向傳播。一個 BUG 就要卡兩天。線代及微積分不及格的人千萬不要嘗試，我快死掉了 QQ",
    timestamp: "2026-05-25 11:15",
    status: "pending"
  },
  {
    id: "rev-pending-2",
    courseId: "113501528",
    courseName: "心理學概論",
    submitter: "張華",
    rating: 5,
    sweetness: 5,
    difficulty: 2,
    homeworkAmount: "很少",
    examTypes: ["報告"],
    verified: "anonymous",
    content: "王老師人爆好！不僅上課學到許多大腦與認知的關係，分組報告只要用心做就沒事。而且不扣考，期末大家在課堂上討論心理學現象真的很有意思。很幸運有選上這門通識！",
    timestamp: "2026-05-25 14:22",
    status: "pending"
  },
  {
    id: "rev-pending-3",
    courseId: "111103514",
    courseName: "Python程式設計",
    submitter: "NCU 小馬",
    rating: 5,
    sweetness: 4,
    difficulty: 2,
    homeworkAmount: "很少",
    examTypes: ["專題"],
    verified: "verified",
    content: "英文授課很有誠意，完全不用擔心聽不懂，老師會用畫圖生動地解釋指標與陣列。助教每次都有錄影，對於程式小白超級佛心，非常值得選！",
    timestamp: "2026-05-26 08:30",
    status: "pending"
  },
  {
    id: "rev-pending-4",
    courseId: "112100874",
    courseName: "社會學入門",
    submitter: "匿名學生",
    rating: 4,
    sweetness: 3,
    difficulty: 3,
    homeworkAmount: "適中",
    examTypes: ["報告", "小考"],
    verified: "none",
    content: "社會學引領我重新反思我的階級特權與都市空間不均等，李教授很會用生動的故事引導討論，雖然平時有許多閱讀文本要讀，但真的是一門醍醐灌頂的社會課。",
    timestamp: "2026-05-26 10:05",
    status: "pending"
  }
];

export const initialApprovedReviews = initialReviews.filter(r => r.status === "approved");
export const initialPendingReviews = initialReviews.filter(r => r.status === "pending");

export const initialDictTerms: DictTerm[] = [
  {
    id: "term-1",
    term: "Binary Tree (二元樹)",
    translation: "二元樹",
    academicDefinition: "一種樹狀資料結構，其中每個節點最多有兩個子節點，通常稱為左子節點與右子節點。",
    plainAnalogy: "就像家族族譜！但規定每對夫妻「最多只能生兩個小孩」，結構非常整齊對稱，便於快速尋找家人。",
    sourceCourse: "資料結構"
  },
  {
    id: "term-2",
    term: "Time Complexity (時間複雜度)",
    translation: "時間複雜度",
    academicDefinition: "描述演算法執行所需時間隨輸入資料量增長而變化的數學函數（通常用大 O 符號表示）。",
    plainAnalogy: "這是評估程式效率的「計速器」。好程式在數據暴增一萬倍時，執行速度依然像高鐵；爛程式則會變得像烏龜爬行。",
    sourceCourse: "資料結構"
  },
  {
    id: "term-3",
    term: "Segment Fault (記憶體段錯誤)",
    translation: "記憶體段錯誤",
    academicDefinition: "程式試圖讀取或寫入未被分配給它的記憶體段，導致作業系統強行終止該程式。",
    plainAnalogy: "這就像是你拿著鄰居家的鑰匙，硬要穿牆進入對方的私密臥室。管理員（作業系統）一發現，就直接把你一腳踢出社區（當機）！",
    sourceCourse: "程式設計/系統規劃"
  },
  {
    id: "term-4",
    term: "Neural Network (類神經網路)",
    translation: "類神經網路",
    academicDefinition: "模擬生物大腦神經元聯結結構的計算模型，藉由大量權重參數的修正來擬合複雜非線性映射關係。",
    plainAnalogy: "就像是一群小朋友在玩接力賽。每個人做答後都看一眼標準答案（正向傳播），答錯了就回頭拍肩膀修正前一個人的想法（反向傳播），直到大家默契無間與模型完美契合。",
    sourceCourse: "機器學習基礎"
  },
  {
    id: "term-5",
    term: "Backpropagation (反向傳播)",
    translation: "反向傳播",
    academicDefinition: "神經網路中計算各層權重對損失函數梯度的一種鏈結法則。誤差自輸出端前向修正回到輸入節點。",
    plainAnalogy: "考完試對答案時，發現錯了五題。你把試卷往回推，檢討是高三哪天不認真，還是高二沒學好，這往回檢視、修正底座的演算法就是反向傳播。",
    sourceCourse: "機器學習"
  },
  {
    id: "term-6",
    term: "Pointer (指標)",
    translation: "指標",
    academicDefinition: "一種專門用來存放另一個變數其記憶體內部實體地址的特殊變數結構。",
    plainAnalogy: "像一個藏寶圖。指標本身不是金幣，但它在信封上寫著：『金幣埋在中央大禮堂的第三棵大松樹底下』，你去那個地址就能找到金幣！",
    sourceCourse: "程式設計"
  }
];

export const initialHandovers: HandoverDoc[] = [
  {
    id: "h-1",
    courseName: "資訊管理導論",
    semester: "111下",
    assistantName: "章明華 (大四學姐)",
    executionFlow: "W1 需去 NCU Portal 開放分組系統，W8 收期中書面報告並分派給三名通識助教評閱，W16 期末 Demo 當天需要借用大禮堂，並準備兩台外接投影機與麥克風。",
    tips: "陳老師不喜歡同學遲到與在群組洗版，分組時務必提醒同學至少每組有一位資管系同學負責專案，否則期末系統會做不出來。",
    files: ["111下_IM2001_分組合約書範本.pdf", "NCU活動場地借用規範.docx"]
  },
  {
    id: "h-2",
    courseName: "機器學習",
    semester: "112上",
    assistantName: "高育祥 (研究所學長)",
    executionFlow: "W6 會有 Numpy 密集手刻作業。助教必須在 GitHub Classroom 上開好 Template，並且寫好 Pytest 測試案例，讓同學提交時自動在 GitHub Actions 跑單元測試評分。W18 評測模型準確度需準備公開數據集與預先隱藏的 Private Data 作為 Kaggle 測試。",
    tips: "手刻 Neural Network 的公式很容易出錯，W5 的 Service Hour 通常會大塞車，請預備雙人排班在資工大樓 201 實驗室。對於基礎代數沒學好的同學，可指引他們先去看大一線代開放式課程 W3、W4 機制。",
    files: ["112上_作業考核Pytest標準解答.py", "Private_Validation_Kaggle.csv"]
  }
];

export const mockActionableFeedbacks = [
  {
    id: "f-1",
    type: "助教排班",
    tag: "critical",
    content: "王教授您好：有 67% 的同學反映作業一（指標操作）及期中考前實驗室 Service Hour 大排長龍，助教解題排不到，建議於 W6 至 W10 調撥額外 2 名通識助教加開排班支援。"
  },
  {
    id: "f-2",
    type: "作業難度",
    tag: "warning",
    content: "大型專案三次（Link List, AVL Tree）難度較深，有大一外系選修同學反映記憶體洩漏（Segment Fault）難以除錯，建議下期課程改進時，引入少量 C++ 智慧指標模板，降低手動釋放記憶體的心智負擔。"
  },
  {
    id: "f-3",
    type: "課堂亮點",
    tag: "success",
    content: "王教授，本學期您的投影片精美，且現場在白板親自畫圖闡釋『二元樹』和『遞迴』的教學，被 94% 同學評為最核心且精彩、最好懂的部分。請繼續保留此上課特色！"
  }
];
