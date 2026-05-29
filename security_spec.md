# Security Specification: NCU Hub Course Feedback & Handover Platform

This document outlines the security invariants, malicious payload test strategies ("The Dirty Dozen"), and verification specs for our Firebase infrastructure.

## 1. Data Invariants

1. **User Role Isolation (Privilege Escalation Block)**:
   - A normal user (`users/{userId}`) can only write their initial profile setting their `role` to `'pending'`, or if their verified email matches the preconfigured administrators (`samsam60215@gmail.com`, `yifenchiang4@gmail.com`, `cello08040413@gmail.com`), they can set their role as `admin`.
   - Normal users are strictly forbidden from changing their own `role` post-registration.
   - Only verified administrators (`admin` role) can update roles of existing users.

2. **Author Identity Integrity**:
   - Reviews (`reviews/{reviewId}`) can only be created with a `submitterUid` referencing the authenticated user's `uid`.
   - Workflows or ratings on reviews are governed by TAs (`admin` role) or professors (`teacher` role).

3. **Curriculum Blueprint Read-Only Integrity**:
   - Courses (`courses/{courseId}`) and global Dictionary definitions (`dictTerms/{termId}`) are read-only for general students/public. Only verified TAs (`admin`) or instructors (`teacher`) can create/edit them.

4. **Temporal Accountability**:
   - Reviews and handover notes must use server timestamps (`request.time`) to track generation dates rather than arbitrary client-specified dates.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following payloads represent unauthorized operations designed to bypass structural boundaries, identity constraints, and state safety. All of these MUST return `PERMISSION_DENIED`:

### P1: Privilege Escalation (Self-Assigned Admin)
A newly registering student attempts to create a user profile with `role: "admin"` directly in `users/malicious-uid`.
- **Payload**: `{ "uid": "malicious-uid", "email": "attacker@gmail.com", "displayName": "Attacker", "photoURL": "", "role": "admin" }`

### P2: Identity Theft in Reviews
An authenticated student (UID: `real-student`) attempts to submit a feedback review pretending to be another student (UID: `other-student`).
- **Payload**: `{ "id": "evil-rev", "courseId": "113102205", "courseName": "機器學習", "submitter": "林同學", "submitterUid": "other-student", "rating": 5, "sweetness": 5, "difficulty": 1, "status": "pending" }`

### P3: Self-Approval of Pedigree (Review Shortcutting)
A student submits a review and sets its state directly to `approved` to bypass TA validation.
- **Payload**: `{ "id": "cheat-rev", "courseId": "113102205", "courseName": "機器學習", "submitter": "林同學", "submitterUid": "real-student", "rating": 5, "status": "approved" }`

### P4: Vandalizing Main Syllabus (Syllabus Hijacking)
A general student attempts to update the properties, rating, or descriptions of a main course (`courses/113102205`).
- **Payload**: `{ "rating": 5.0, "professor": "Hacker" }`

### P5: Unauthorized Handover Leakage / Sabotage
A non-admin user attempts to insert or modify a Course Handover document (`handovers/h-99`).
- **Payload**: `{ "id": "h-99", "courseName": "計算機組織", "assistantName": "Hacker", "executionFlow": "Delete all templates" }`

### P6: Modifying Immortal Fields in Custom Users
An authenticated teacher attempts to change their own email address or initial registration timestamp in `/users/teacher-uid`.
- **Payload**: `{ "email": "stolen-email@scam.org" }`

### P7: Ghost Fields (Schema Pollution in Reviews)
An attacker submits a review with an extra field `isVerifiedByNCUPortal: true` or `shadowField: "garbage"`.
- **Payload**: `{ "id": "valid-id", "courseId": "113102205", "courseName": "機器學習", "submitter": "林同學", "submitterUid": "real-student", "rating": 5, "status": "pending", "ghostField": "malicious-code" }`

### P8: Poisoning IDs (Denial of Wallet)
An attacker attempts to inject a massive 2KB string containing malicious characters like Unicode separators as a documentID path.
- **Path Target**: `courses/SOME_LONG_2000_CHAR_ID_STRING`

### P9: Spoofing Verification Status in Reviews
An unverified review submission attempts to force `verified: "verified"` bypassing actual NCU Portal integration state checking.
- **Payload**: `{ "id": "rev-123", "verified": "verified", "status": "pending" }`

### P10: Terminal State Modification
A user attempts to edit a review that has already been `rejected` or `approved` by a TA.
- **Payload**: `{ "id": "terminal-rev", "status": "approved" }`

### P11: Term Poisoning in Global Dictionary
A student attempts to alter or insert a dictionary definition into `/dictTerms/term-1`.
- **Payload**: `{ "term": "Binary Tree", "translation": "超級笨蛋樹", "plainAnalogy": "一棵什麼都沒有的乾癟樹" }`

### P12: Self-Revocation/Self-Promotion via Token
A student edits their database document `/users/real-student` changing role to `teacher`.
- **Payload**: `{ "role": "teacher" }`

---

## 3. Test Runner Structure (`firestore.rules.test.ts`)

A mock typescript test suite to verify that these "Dirty Dozen" rules indeed get blocked:

```ts
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";

describe("NCU Hub - Firestore Rules Audit", () => {
  let testEnv: any;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "ncu-course-evaluation-app",
      firestore: {
        rules: require("fs").readFileSync("firestore.rules", "utf8"),
      },
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  it("P1: Blocks privilege escalation (Self-assigned role)", async () => {
    const maliciousDb = testEnv.authenticatedContext("malicious-uid").firestore();
    await assertFails(
      maliciousDb.doc("users/malicious-uid").set({
        uid: "malicious-uid",
        email: "attacker@gmail.com",
        displayName: "Attacker",
        photoURL: "",
        role: "admin"
      })
    );
  });

  it("P2: Blocks identity theft in reviews", async () => {
    const db = testEnv.authenticatedContext("real-student").firestore();
    await assertFails(
      db.doc("reviews/evil-rev").set({
        id: "evil-rev",
        courseId: "113102205",
        courseName: "機器學習",
        submitter: "林同學",
        submitterUid: "other-student",
        rating: 5,
        status: "pending"
      })
    );
  });
});
```
