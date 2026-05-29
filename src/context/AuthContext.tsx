import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  collection, 
  onSnapshot,
  writeBatch,
  query,
  where
} from "firebase/firestore";
import { auth, db, ADMIN_EMAILS, handleFirestoreError, OperationType } from "../firebase";
import { Course, Review, DictTerm, HandoverDoc, UserProfile } from "../types";
import { initialCourses, initialApprovedReviews, initialPendingReviews, initialDictTerms, initialHandovers } from "../mockData";

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  
  // Real-time collections synced from Firestore
  courses: Course[];
  reviews: Review[];
  pendingReviews: Review[];
  handovers: HandoverDoc[];
  dictTerms: DictTerm[];
  allUsers: UserProfile[]; // Accessible only to admins
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Firestore collections states
  const [courses, setCourses] = useState<Course[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [pendingReviews, setPendingReviews] = useState<Review[]>([]);
  const [handovers, setHandovers] = useState<HandoverDoc[]>([]);
  const [dictTerms, setDictTerms] = useState<DictTerm[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  // 1. Observe Authentication changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch or create user profile
        try {
          const profileRef = doc(db, "users", firebaseUser.uid);
          const profileSnap = await getDoc(profileRef);

          let userProfile: UserProfile;

          if (profileSnap.exists()) {
            userProfile = profileSnap.data() as UserProfile;
            
            // Core safety: If their email has been added to ADMIN_EMAILS, update their role to admin
            if (ADMIN_EMAILS.includes(firebaseUser.email || "") && userProfile.role !== "admin") {
              userProfile.role = "admin";
              await setDoc(profileRef, userProfile);
            }
          } else {
            // New user registration
            const isAdminEmail = ADMIN_EMAILS.includes(firebaseUser.email || "");
            userProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "中大用戶",
              photoURL: firebaseUser.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80",
              role: isAdminEmail ? "admin" : "pending"
            };
            await setDoc(profileRef, userProfile);
          }

          setProfile(userProfile);

          // Seed the database if we are admin or teacher
          if (userProfile.role === "admin" || userProfile.role === "teacher") {
            await seedDatabase();
          }
        } catch (err: any) {
          console.error("Error setting up user profile:", err);
          // High-safety fallback: if we can't fetch profile (e.g., placeholder project offline),
          // assign client role based on email locally so they can still operate properly.
          const isAdminEmail = ADMIN_EMAILS.includes(firebaseUser.email || "");
          setProfile({
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "",
            photoURL: firebaseUser.photoURL || "",
            role: isAdminEmail ? "admin" : "pending"
          });
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time synchronizations based on Auth validation
  useEffect(() => {
    if (!authReady || !user) {
      // Clear data states if unauthenticated
      setCourses([]);
      setReviews([]);
      setPendingReviews([]);
      setHandovers([]);
      setDictTerms([]);
      setAllUsers([]);
      return;
    }

    // A. SYNC COURSES (all logged-in users can read)
    const unsubCourses = onSnapshot(
      collection(db, "courses"),
      (snap) => {
        const list: Course[] = [];
        snap.forEach((doc) => {
          list.push(doc.data() as Course);
        });
        // Sort course ID
        setCourses(list.sort((a, b) => a.id.localeCompare(b.id)));
      },
      (err) => console.log("Courses Snapshot Error (not loaded or no permission yet)")
    );

    // B. SYNC REVIEWS
    const unsubReviews = onSnapshot(
      collection(db, "reviews"),
      (snap) => {
        const approved: Review[] = [];
        const pending: Review[] = [];
        snap.forEach((doc) => {
          const rev = doc.data() as Review;
          if (rev.status === "approved") {
            approved.push(rev);
          } else if (rev.status === "pending") {
            pending.push(rev);
          }
        });
        // Sort by timestamp descending
        setReviews(approved.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
        setPendingReviews(pending.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
      },
      (err) => console.log("Reviews Snapshot Error")
    );

    // C. SYNC TERMS (all logged-in users can read)
    const unsubTerms = onSnapshot(
      collection(db, "dictTerms"),
      (snap) => {
        const list: DictTerm[] = [];
        snap.forEach((doc) => {
          list.push(doc.data() as DictTerm);
        });
        setDictTerms(list);
      },
      (err) => console.log("Terms Snapshot Error")
    );

    // D. SYNC HANDOVERS (admins and teachers can read)
    let unsubHandovers = () => {};
    if (profile?.role === "admin" || profile?.role === "teacher") {
      unsubHandovers = onSnapshot(
        collection(db, "handovers"),
        (snap) => {
          const list: HandoverDoc[] = [];
          snap.forEach((doc) => {
            list.push(doc.data() as HandoverDoc);
          });
          setHandovers(list);
        },
        (err) => console.log("Handovers Snapshot Error:", err)
      );
    }

    // E. SYNC USERS LIST (only admins can read and manage roles)
    let unsubUsers = () => {};
    if (profile?.role === "admin") {
      unsubUsers = onSnapshot(
        collection(db, "users"),
        (snap) => {
          const list: UserProfile[] = [];
          snap.forEach((doc) => {
            list.push(doc.data() as UserProfile);
          });
          setAllUsers(list);
        },
        (err) => console.log("Users Snapshot Error:", err)
      );
    }

    return () => {
      unsubCourses();
      unsubReviews();
      unsubTerms();
      unsubHandovers();
      unsubUsers();
    };
  }, [authReady, user, profile]);

  // Seeding Database safely
  const seedDatabase = async () => {
    try {
      // 1. Seed courses
      const coursesSnap = await getDocs(collection(db, "courses"));
      if (coursesSnap.empty) {
        console.log("Seeding initial courses to Firestore...");
        const batch = writeBatch(db);
        initialCourses.forEach((course) => {
          const docRef = doc(db, "courses", course.id);
          batch.set(docRef, course);
        });
        await batch.commit();
      }

      // 2. Seed reviews (with submission structures mapped)
      const reviewsSnap = await getDocs(collection(db, "reviews"));
      if (reviewsSnap.empty) {
        console.log("Seeding initial reviews to Firestore...");
        const batch = writeBatch(db);
        const allInitialReviews = [
          ...initialApprovedReviews,
          ...initialPendingReviews
        ];
        allInitialReviews.forEach((review) => {
          const r = {
            ...review,
            submitterUid: review.id.startsWith("rev-pending-") ? "mock-pending-submitter" : "mock-approved-submitter"
          };
          const docRef = doc(db, "reviews", r.id);
          batch.set(docRef, r);
        });
        await batch.commit();
      }

      // 3. Seed dictionaries
      const dictSnap = await getDocs(collection(db, "dictTerms"));
      if (dictSnap.empty) {
        console.log("Seeding initial terms to Firestore...");
        const batch = writeBatch(db);
        initialDictTerms.forEach((term) => {
          const docRef = doc(db, "dictTerms", term.id);
          batch.set(docRef, term);
        });
        await batch.commit();
      }

      // 4. Seed handovers
      const handoverSnap = await getDocs(collection(db, "handovers"));
      if (handoverSnap.empty) {
        console.log("Seeding initial handovers to Firestore...");
        const batch = writeBatch(db);
        initialHandovers.forEach((ho) => {
          const docRef = doc(db, "handovers", ho.id);
          batch.set(docRef, ho);
        });
        await batch.commit();
      }
    } catch (err) {
      console.warn("Seeding caught expected limitations or skipped:", err);
    }
  };

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      // Enforce Google Account selector dialog
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Google login failed:", err);
      // Fallback for isolated preview mode when real authentication flow is blocked by iframe constraints.
      // We simulate a mock login for development ease if wanted, or propagate the error.
      alert(`登入發生異常: ${err.message || err}`);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Signout error:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        loginWithGoogle,
        logout,
        courses,
        reviews,
        pendingReviews,
        handovers,
        dictTerms,
        allUsers
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
