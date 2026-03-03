# COGNIVIA MVP IMPLEMENTATION PLAN

**Target Audience:** Students Only (Grades 6-12)  
**Focus:** Prerequisite-Based Skill Training & Testing  
**Timeline:** 30 Days to Working MVP  
**Date Created:** February 27, 2026

---

## EXECUTIVE SUMMARY

### MVP Philosophy: **Same Pattern for Training & Testing**

The system will use **one unified workflow** for both:
- **Training Mode** (Practice): Learn skills, get feedback, no pressure
- **Testing Mode** (Assessment): Prove mastery, formal evaluation

**Key Principle:** Same questions, same interface, different contexts.

---

## CORE MVP VISION

### Student Journey:
```
1. Student logs in
2. Views skill tree (7 cognitive skills)
3. Sees locked/unlocked skills based on prerequisites
4. Selects an unlocked skill
5. Chooses mode: TRAIN or TEST
6. System generates question at appropriate difficulty
7. Student answers
8. System evaluates and updates mastery
9. System shows progress and unlocks next skill when ready
10. Repeat
```

### Success Criteria:
- ✅ Student can complete full learning path for 1 skill
- ✅ Prerequisite skills must be mastered before advancing
- ✅ Mastery percentage updates after each question
- ✅ Same question generation logic for train & test modes
- ✅ Clear visual feedback on progress

---

## ARCHITECTURE DECISIONS

### What We KEEP (from existing codebase)

#### ✅ Backend Models (No Changes)
- `AppUser` - Authentication
- `Student` - Profile
- `Topic` - 7 cognitive skills
- `SkillMatrix` - Grade-wise progression with prerequisites
- `Question` - Generated questions
- `StudentTopicSkill` - Mastery tracking
- `Assessment` - Context (train vs test mode)
- `AnswerSnapshot` - Raw answers
- `ResponseEvaluation` - Scoring

#### ✅ Backend Services (Keep Core)
- `AuthService` - Login/signup
- `ProblemGenerationService` - AI question generation
- `ResponseEvaluationService` - Grading

#### ✅ Frontend Structure
- Authentication pages (working)
- API service layer
- Dashboard skeleton

### What We REMOVE/Postpone

#### 🚫 Remove from MVP
- `ThinkingProfileAnalysisService` (too complex)
- `ThinkingProfileSnapshot` model
- Cognitive signal framework
- Scenario archetypes
- Question versioning
- 9 question types (keep only MCQ, short-answer, scenario)
- Multi-language support
- OAuth/phone login

#### ⏸️ Postpone to v2
- Certification system
- Employer dashboard
- Advanced analytics
- Diagnostic reports
- Multi-language

---

## PREREQUISITE-BASED SKILL SYSTEM

### Skill Tree Structure

```
Grade 6-8 (Foundation):
├─ Logical Reasoning (Grade 6)          [No prerequisites]
├─ Pattern Recognition (Grade 6)        [No prerequisites]
├─ Analytical Problem Solving (Grade 6) [No prerequisites]
└─ Resource Optimization (Grade 6)      [Prerequisite: Logical Reasoning 70%]

Grade 8-10 (Intermediate):
├─ System Design (Grade 8)              [Prerequisite: Logical Reasoning 80%]
├─ Critical Thinking (Grade 7)          [Prerequisite: Pattern Recognition 70%]

Grade 10-12 (Advanced):
└─ Ethical Decision Making (Grade 8)    [Prerequisite: Critical Thinking 75%]
```

### Mastery Levels
- **0-29%**: Novice (Red) - Just started
- **30-69%**: Developing (Yellow) - Making progress
- **70-89%**: Competent (Green) - Mastered, can proceed
- **90-100%**: Advanced (Blue) - Exceptional

### Prerequisite Rules
```javascript
// Example: To unlock Resource Optimization
Prerequisites: {
  "Logical Reasoning": 70%  // Must be Competent or above
}

// Example: To unlock System Design
Prerequisites: {
  "Logical Reasoning": 80%  // Must be higher competency
}
```

---

## UNIFIED WORKFLOW: TRAIN vs TEST

### Mode Comparison

| Aspect | TRAIN Mode (Practice) | TEST Mode (Assessment) |
|--------|----------------------|----------------------|
| **Purpose** | Learn, explore, experiment | Prove mastery |
| **Feedback** | Immediate, detailed | Delayed until end |
| **Hints** | Available on request | Not available |
| **Time Limit** | None | Optional |
| **Retries** | Unlimited | No retries |
| **Resources** | All allowed (AI, internet) | Per question policy |
| **Mastery Impact** | Small weight (0.5x) | Full weight (1.0x) |
| **Questions** | Same generation logic | Same generation logic |
| **UI** | Relaxed, supportive | Focused, formal |

### Implementation Pattern

Both modes use the **same core components**:
```javascript
// Same question generation
const question = await ProblemGenerationService.generateProblem({
  topics: [skill.name],
  difficultyLevel: student.currentDifficulty,
  mode: 'train' // or 'test'
});

// Same evaluation
const evaluation = await ResponseEvaluationService.evaluateResponse({
  answerSnapshotId: answerId
});

// Different mastery weight
const masteryDelta = evaluation.percentageScore * (mode === 'train' ? 0.5 : 1.0);
```

### Why Same Pattern Works
1. **Code Reuse**: One set of components, two contexts
2. **Consistent Experience**: Students familiar with interface
3. **Fair Testing**: Test mode isn't surprising, just formal
4. **Simpler Maintenance**: One workflow to debug

---

## 30-DAY IMPLEMENTATION PLAN

### WEEK 1: Core Assessment Workflow (Days 1-7)

#### Day 1-2: Backend Assessment Flow
**Task:** Create AssessmentController with core actions

```javascript
// cognitive-backend/api/controllers/AssessmentController.js

module.exports = {
  // Start a training or testing session
  startSession: async function(req, res) {
    // Input: topicId, mode ('train' | 'test')
    // Output: assessmentId, first question
  },
  
  // Get next question in session
  getNextQuestion: async function(req, res) {
    // Input: assessmentId
    // Logic: Check mastery, select difficulty, generate question
    // Output: question object
  },
  
  // Submit answer
  submitAnswer: async function(req, res) {
    // Input: assessmentId, questionId, answer
    // Logic: Save to AnswerSnapshot, evaluate, update mastery
    // Output: evaluation (immediate for train, delayed for test)
  },
  
  // End session
  endSession: async function(req, res) {
    // Input: assessmentId
    // Output: summary, mastery changes, next recommendations
  }
};
```

**Routes to Add:**
```javascript
// cognitive-backend/config/routes.js
'POST /api/assessment/start': 'AssessmentController.startSession',
'GET /api/assessment/:id/next-question': 'AssessmentController.getNextQuestion',
'POST /api/assessment/:id/submit': 'AssessmentController.submitAnswer',
'POST /api/assessment/:id/end': 'AssessmentController.endSession',
```

**Deliverable:** API endpoints working, tested with Postman

---

#### Day 3-4: Mastery Update Logic
**Task:** Implement mastery calculation after each question

```javascript
// cognitive-backend/api/helpers/masteryHelper.js

module.exports = {
  /**
   * Update student mastery after question attempt
   * @param {string} studentId
   * @param {string} topicId
   * @param {object} evaluation - ResponseEvaluation
   * @param {string} mode - 'train' or 'test'
   */
  updateMastery: async function(studentId, topicId, evaluation, mode) {
    const skill = await StudentTopicSkill.findOne({studentId, topicId});
    
    // Weight based on mode
    const weight = mode === 'train' ? 0.5 : 1.0;
    
    // Calculate new mastery (weighted average)
    const newMastery = (
      skill.masteryPercentage * skill.totalAttempts + 
      evaluation.percentageScore * weight
    ) / (skill.totalAttempts + weight);
    
    // Update skill level based on mastery
    let newSkillLevel = skill.skillLevel;
    if (newMastery >= 90) newSkillLevel = 'advanced';
    else if (newMastery >= 70) newSkillLevel = 'competent';
    else if (newMastery >= 30) newSkillLevel = 'developing';
    else newSkillLevel = 'emerging';
    
    // Adjust difficulty based on recent performance
    let newDifficulty = skill.currentDifficultyLevel;
    if (evaluation.percentageScore >= 0.8) {
      newDifficulty += 3; // Make harder
    } else if (evaluation.percentageScore < 0.5) {
      newDifficulty -= 2; // Make easier
    }
    
    // Update record
    await StudentTopicSkill.updateOne({id: skill.id}).set({
      masteryPercentage: Math.round(newMastery),
      skillLevel: newSkillLevel,
      currentDifficultyLevel: Math.max(1, Math.min(60, newDifficulty)),
      totalAttempts: skill.totalAttempts + 1,
      lastAttemptAt: new Date()
    });
    
    return { masteryPercentage: Math.round(newMastery), skillLevel: newSkillLevel };
  }
};
```

**Integration:** Call this after `ResponseEvaluationService.evaluateResponse()`

**Deliverable:** Mastery updates correctly after each answer

---

#### Day 5-6: Frontend Question Display
**Task:** Create question display and answer submission UI

```typescript
// cognitive-frontend/src/pages/Assessment/TakeAssessment.tsx

interface QuestionDisplayProps {
  question: Question;
  mode: 'train' | 'test';
  onSubmit: (answer: any) => void;
  onHintRequest?: () => void; // Only for train mode
}

const TakeAssessment: React.FC = () => {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState<any>(null);
  const [feedback, setFeedback] = useState<Evaluation | null>(null);
  
  const handleSubmit = async () => {
    // POST /api/assessment/:id/submit
    const response = await api.post(`/api/assessment/${assessment.id}/submit`, {
      questionId: currentQuestion.id,
      answer: answer
    });
    
    if (assessment.mode === 'train') {
      setFeedback(response.data.evaluation); // Show immediately
    }
    
    // Get next question
    loadNextQuestion();
  };
  
  // ... render question based on type
};
```

**Components to Create:**
- `<QuestionDisplay />` - Shows question text, context, media
- `<MCQAnswer />` - Multiple choice interface
- `<ShortAnswerInput />` - Text input for short answers
- `<FeedbackPanel />` - Shows evaluation results
- `<ProgressBar />` - Shows questions completed

**Deliverable:** Student can see question, answer, submit, see feedback (train mode)

---

#### Day 7: End-to-End Test
**Task:** Test complete flow

**Test Scenario:**
1. Login as student (Grade 8)
2. Start training session for "Logical Reasoning"
3. Answer 5 questions
4. See mastery increase from 0% → 25%
5. End session
6. See updated mastery on dashboard

**Deliverable:** Working end-to-end flow for ONE skill

---

### WEEK 2: Adaptive Learning Engine (Days 8-14)

#### Day 8-9: Question Recommendation Engine
**Task:** Implement adaptive question selection

```javascript
// cognitive-backend/api/helpers/questionRecommender.js

module.exports = {
  /**
   * Select next question based on student mastery
   */
  getNextQuestion: async function(studentId, topicId, mode) {
    const skill = await StudentTopicSkill.findOne({studentId, topicId});
    const student = await Student.findOne({userId: skill.studentId});
    
    // Determine target difficulty
    let targetDifficulty = skill.currentDifficultyLevel;
    
    // Get skill matrix for this topic and grade
    const skillMatrix = await SkillMatrix.findOne({
      topicId: topicId,
      grade: student.grade
    });
    
    // Select sub-topic based on mastery
    let subTopic;
    if (skill.masteryPercentage < 30) {
      // Focus on basic sub-topics
      subTopic = skillMatrix.subTopics.find(st => st.complexity === 'basic');
    } else if (skill.masteryPercentage < 70) {
      // Move to intermediate
      subTopic = skillMatrix.subTopics.find(st => st.complexity === 'intermediate');
    } else {
      // Advanced challenges
      subTopic = skillMatrix.subTopics.find(st => st.complexity === 'advanced');
    }
    
    // Generate question
    const question = await ProblemGenerationService.generateProblem({
      topics: [subTopic.name],
      domain: 'General',
      difficultyLevel: targetDifficulty,
      questionType: 'multiple-choice', // Vary based on subTopic
      assessmentType: 'traditional',
      createdBy: 'system',
      context: {
        studentGrade: student.grade,
        currentMastery: skill.masteryPercentage,
        mode: mode
      }
    });
    
    return question;
  }
};
```

**Deliverable:** Questions adapt to student performance

---

#### Day 10-11: Prerequisite Checking
**Task:** Implement skill unlocking based on prerequisites

```javascript
// cognitive-backend/api/helpers/prerequisiteChecker.js

module.exports = {
  /**
   * Check if student can access a topic
   */
  canAccessTopic: async function(studentId, topicId) {
    const topic = await Topic.findOne({id: topicId});
    const student = await Student.findOne({userId: studentId});
    
    // Get skill matrix for this topic and student's grade
    const skillMatrix = await SkillMatrix.findOne({
      topicId: topicId,
      grade: student.grade
    });
    
    if (!skillMatrix || !skillMatrix.prerequisites || skillMatrix.prerequisites.length === 0) {
      return { allowed: true, reason: 'No prerequisites' };
    }
    
    // Check each prerequisite
    for (const prereq of skillMatrix.prerequisites) {
      const prereqTopic = await Topic.findOne({name: prereq.subTopic});
      const studentSkill = await StudentTopicSkill.findOne({
        studentId: studentId,
        topicId: prereqTopic.id
      });
      
      // Need at least 70% mastery in prerequisite
      if (!studentSkill || studentSkill.masteryPercentage < 70) {
        return {
          allowed: false,
          reason: `Must master ${prereq.subTopic} (70%+) first`,
          prerequisite: prereq.subTopic,
          currentMastery: studentSkill ? studentSkill.masteryPercentage : 0
        };
      }
    }
    
    return { allowed: true, reason: 'All prerequisites met' };
  },
  
  /**
   * Get all accessible topics for student
   */
  getAccessibleTopics: async function(studentId) {
    const student = await Student.findOne({userId: studentId});
    const allTopics = await Topic.find({isActive: true});
    
    const accessible = [];
    const locked = [];
    
    for (const topic of allTopics) {
      const access = await this.canAccessTopic(studentId, topic.id);
      
      if (access.allowed) {
        // Get current mastery
        const skill = await StudentTopicSkill.findOne({
          studentId: studentId,
          topicId: topic.id
        });
        
        accessible.push({
          ...topic,
          masteryPercentage: skill ? skill.masteryPercentage : 0,
          skillLevel: skill ? skill.skillLevel : 'emerging'
        });
      } else {
        locked.push({
          ...topic,
          lockReason: access.reason,
          prerequisite: access.prerequisite,
          prerequisiteMastery: access.currentMastery
        });
      }
    }
    
    return { accessible, locked };
  }
};
```

**New Endpoint:**
```javascript
// GET /api/student/skills
'GET /api/student/skills': 'StudentController.getSkills',

// In StudentController:
getSkills: async function(req, res) {
  const studentId = req.user.id;
  const { accessible, locked } = await prerequisiteChecker.getAccessibleTopics(studentId);
  return res.ok({ accessible, locked });
}
```

**Deliverable:** Skills lock/unlock based on mastery

---

#### Day 12-13: Progress Dashboard
**Task:** Build comprehensive progress view

```typescript
// cognitive-frontend/src/pages/Student/Progress.tsx

interface SkillProgress {
  id: string;
  name: string;
  masteryPercentage: number;
  skillLevel: 'emerging' | 'developing' | 'competent' | 'advanced';
  locked: boolean;
  lockReason?: string;
  questionsAttempted: number;
  lastAttemptAt?: string;
}

const ProgressDashboard: React.FC = () => {
  const [skills, setSkills] = useState<SkillProgress[]>([]);
  
  useEffect(() => {
    fetchSkills();
  }, []);
  
  const fetchSkills = async () => {
    const response = await api.get('/api/student/skills');
    const allSkills = [
      ...response.data.accessible.map(s => ({...s, locked: false})),
      ...response.data.locked.map(s => ({...s, locked: true}))
    ];
    setSkills(allSkills);
  };
  
  const getMasteryColor = (percentage: number) => {
    if (percentage >= 90) return 'text-blue-600';
    if (percentage >= 70) return 'text-green-600';
    if (percentage >= 30) return 'text-yellow-600';
    return 'text-red-600';
  };
  
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Your Learning Journey</h1>
      
      <div className="grid gap-4">
        {skills.map(skill => (
          <div 
            key={skill.id}
            className={`border rounded-lg p-4 ${skill.locked ? 'opacity-50 bg-gray-50' : 'bg-white'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold">{skill.name}</h3>
                  {skill.locked && (
                    <span className="text-sm text-gray-500">🔒 Locked</span>
                  )}
                </div>
                
                {skill.locked ? (
                  <p className="text-sm text-gray-600 mt-1">{skill.lockReason}</p>
                ) : (
                  <div className="mt-2">
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getMasteryColor(skill.masteryPercentage)} bg-current`}
                            style={{width: `${skill.masteryPercentage}%`}}
                          />
                        </div>
                      </div>
                      <span className={`text-lg font-bold ${getMasteryColor(skill.masteryPercentage)}`}>
                        {skill.masteryPercentage}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Level: <span className="font-medium capitalize">{skill.skillLevel}</span>
                      {' • '}
                      {skill.questionsAttempted} questions attempted
                    </p>
                  </div>
                )}
              </div>
              
              {!skill.locked && (
                <div className="flex gap-2">
                  <Link 
                    to={`/assessment/train/${skill.id}`}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Train
                  </Link>
                  <Link 
                    to={`/assessment/test/${skill.id}`}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Test
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

**Deliverable:** Visual skill tree with locked/unlocked states

---

#### Day 14: Testing & Bug Fixes
**Task:** End-to-end testing

**Test Scenarios:**
1. New student sees only foundation skills unlocked
2. Master Logical Reasoning to 70% → Resource Optimization unlocks
3. Master Logical Reasoning to 80% → System Design unlocks
4. Try to access locked skill → Show error with prerequisite info
5. Complete 20 questions in train mode → See mastery progression
6. Take test mode → See different feedback timing

**Deliverable:** Stable adaptive learning flow

---

### WEEK 3: Mode Differentiation & Polish (Days 15-21)

#### Day 15-16: Train Mode Features
**Task:** Add training-specific features

**Features:**
1. **Hints System**
```typescript
// Show hints progressively in train mode
const [hintsUsed, setHintsUsed] = useState(0);

const requestHint = async () => {
  if (mode === 'test') return; // Not allowed in test mode
  
  const hint = question.hints[hintsUsed];
  setHintsUsed(prev => prev + 1);
  // Display hint, apply small point penalty
};
```

2. **Immediate Feedback**
```typescript
// Show detailed feedback after each answer in train mode
<FeedbackPanel 
  evaluation={evaluation}
  showDetailed={mode === 'train'}
  explanation={question.explanation}
  correctAnswer={question.correctAnswer}
/>
```

3. **Allow Retries**
```typescript
// Train mode: Student can try again after wrong answer
{mode === 'train' && !evaluation.isCorrect && (
  <button onClick={retryQuestion}>
    Try Again
  </button>
)}
```

**Deliverable:** Training mode is supportive and educational

---

#### Day 17-18: Test Mode Features
**Task:** Add testing-specific features

**Features:**
1. **Delayed Feedback**
```typescript
// Store all evaluations, show at end
const [pendingEvaluations, setPendingEvaluations] = useState([]);

const submitAnswer = async () => {
  const eval = await api.post('/api/assessment/:id/submit', {answer});
  
  if (mode === 'test') {
    setPendingEvaluations(prev => [...prev, eval]);
    // Don't show feedback yet
  }
};

const endSession = async () => {
  // Show all results at once
  setShowResults(true);
};
```

2. **Optional Timer**
```typescript
// Add countdown timer for test mode
{mode === 'test' && assessment.timeLimit && (
  <Timer 
    duration={assessment.timeLimit} 
    onExpire={autoSubmit}
  />
)}
```

3. **No Hints/Resources**
```typescript
// Hide hint button in test mode
{mode === 'train' && (
  <button onClick={requestHint}>
    💡 Get Hint
  </button>
)}
```

**Deliverable:** Test mode feels formal and focused

---

#### Day 19-20: Session Summary
**Task:** Build end-of-session summary screen

```typescript
// cognitive-frontend/src/pages/Assessment/SessionSummary.tsx

interface SessionSummaryProps {
  assessment: Assessment;
  evaluations: Evaluation[];
  masteryBefore: number;
  masteryAfter: number;
}

const SessionSummary: React.FC<SessionSummaryProps> = ({
  assessment, evaluations, masteryBefore, masteryAfter
}) => {
  const totalQuestions = evaluations.length;
  const correctAnswers = evaluations.filter(e => e.isCorrect).length;
  const averageScore = evaluations.reduce((sum, e) => sum + e.percentageScore, 0) / totalQuestions;
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Session Complete! 🎉
      </h1>
      
      {/* Overall Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard 
          label="Questions Answered"
          value={totalQuestions}
        />
        <StatCard 
          label="Correct Answers"
          value={`${correctAnswers}/${totalQuestions}`}
        />
        <StatCard 
          label="Average Score"
          value={`${Math.round(averageScore * 100)}%`}
        />
      </div>
      
      {/* Mastery Progress */}
      <div className="bg-white rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Mastery Progress</h2>
        <div className="flex items-center justify-between">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-400">{masteryBefore}%</div>
            <div className="text-sm text-gray-600">Before</div>
          </div>
          <div className="text-4xl text-gray-400">→</div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{masteryAfter}%</div>
            <div className="text-sm text-gray-600">After</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              +{masteryAfter - masteryBefore}%
            </div>
            <div className="text-sm text-gray-600">Gained</div>
          </div>
        </div>
      </div>
      
      {/* Question-by-Question Review (for test mode) */}
      {assessment.mode === 'test' && (
        <div className="bg-white rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Detailed Review</h2>
          {evaluations.map((eval, idx) => (
            <QuestionReview key={idx} evaluation={eval} number={idx + 1} />
          ))}
        </div>
      )}
      
      {/* Next Steps */}
      <div className="mt-6 flex gap-4">
        <button 
          onClick={() => navigate('/progress')}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg"
        >
          View All Skills
        </button>
        <button 
          onClick={startNewSession}
          className="px-6 py-3 bg-green-600 text-white rounded-lg"
        >
          Practice Again
        </button>
      </div>
    </div>
  );
};
```

**Deliverable:** Motivating summary with clear progress

---

#### Day 21: UI Polish & Responsive Design
**Task:** Polish user interface

**Improvements:**
1. Loading states for all async operations
2. Error handling with user-friendly messages
3. Mobile-responsive layouts
4. Smooth transitions between questions
5. Accessibility improvements (ARIA labels, keyboard navigation)
6. Color-coded mastery levels (red/yellow/green/blue)

**Deliverable:** Professional, polished UI

---

### WEEK 4: Testing, Documentation & Deployment (Days 22-30)

#### Day 22-24: User Testing
**Task:** Test with real users (or user personas)

**Test Users:**
- Grade 6 student: Test foundation skills
- Grade 8 student: Test intermediate progression
- Grade 12 student: Test full skill tree

**Test Cases:**
1. Complete learning path for one skill (0% → 90%)
2. Unlock prerequisite-gated skills
3. Switch between train and test modes
4. Handle errors (network issues, invalid answers)
5. Session persistence (refresh mid-session)

**Collect Feedback:**
- Is the progression clear?
- Are prerequisites intuitive?
- Is train vs test distinction clear?
- Any confusing UI elements?

**Deliverable:** Bug list and UX improvement backlog

---

#### Day 25-26: Bug Fixes & Refinements
**Task:** Address issues from testing

**Priority Fixes:**
1. Mastery calculation edge cases
2. Question generation failures
3. Session state management
4. UI glitches on mobile
5. Error message clarity

**Deliverable:** Stable, bug-free experience

---

#### Day 27-28: User Documentation
**Task:** Create student-facing help content

**Documents to Create:**
1. **Getting Started Guide**
   - How to login
   - Understanding the skill tree
   - Difference between Train and Test modes
   - Reading mastery percentages

2. **FAQ**
   - Why is a skill locked?
   - How do I unlock new skills?
   - What's the difference between Train and Test?
   - How is mastery calculated?

3. **In-App Tooltips**
   - Hover help on mastery bars
   - Lock icons explain prerequisites
   - Mode selection shows key differences

**Deliverable:** Self-service help system

---

#### Day 29: Final Testing & QA
**Task:** Comprehensive QA checklist

**Checklist:**
- [ ] Authentication (login, logout, session persistence)
- [ ] Skill tree loads correctly for all grades
- [ ] Prerequisites enforce properly
- [ ] Question generation works for all 7 skills
- [ ] Answers evaluate correctly
- [ ] Mastery updates after each answer
- [ ] Progress dashboard reflects real-time changes
- [ ] Train mode shows hints and immediate feedback
- [ ] Test mode delays feedback until end
- [ ] Session summary shows accurate statistics
- [ ] Mobile responsive on 3 screen sizes
- [ ] Error handling covers all failure modes
- [ ] Performance: <2s page loads, <1s API responses

**Deliverable:** Production-ready application

---

#### Day 30: Deployment & Launch
**Task:** Deploy MVP to production

**Deployment Steps:**
1. Configure production environment variables
2. Set up production database (MongoDB Atlas)
3. Deploy backend to hosting (Heroku, Railway, or AWS)
4. Deploy frontend to hosting (Vercel, Netlify)
5. Configure CORS for production domains
6. Set up monitoring (error tracking, analytics)
7. Create backup system

**Launch Checklist:**
- [ ] SSL certificates configured
- [ ] Environment variables secured
- [ ] Database backups automated
- [ ] Error monitoring active (Sentry)
- [ ] Analytics tracking enabled (Plausible/Google Analytics)
- [ ] Load testing completed (50 concurrent users)
- [ ] Rollback plan documented

**Deliverable:** Live MVP at production URL

---

## POST-MVP ROADMAP (Months 2-6)

### Month 2: Enhanced Training
- [ ] Add explanation videos for each skill
- [ ] Implement spaced repetition reminders
- [ ] Add achievement badges
- [ ] Build streak tracking

### Month 3: Assessment Improvements
- [ ] Add essay-type questions
- [ ] Implement peer comparison (anonymous)
- [ ] Add timed challenges
- [ ] Build leaderboard (optional opt-in)

### Month 4: Analytics & Insights
- [ ] Student analytics dashboard
- [ ] Time spent per skill tracking
- [ ] Learning velocity metrics
- [ ] Weak area identification

### Month 5: Certification (Phase 1)
- [ ] Certificate model and generation
- [ ] Certification assessment workflow
- [ ] PDF certificate download
- [ ] Certificate verification page

### Month 6: Certification (Phase 2)
- [ ] Digital signatures
- [ ] Blockchain verification (optional)
- [ ] Employer verification API
- [ ] Public certificate gallery

---

## TECHNICAL SPECIFICATIONS

### API Endpoints (MVP)

```javascript
// Authentication
POST   /api/auth/signup/email
POST   /api/auth/login/email
GET    /api/auth/me
POST   /api/auth/logout

// Student Profile
GET    /api/student/profile
PUT    /api/student/profile
GET    /api/student/skills              // New: Get accessible/locked skills

// Assessment Flow
POST   /api/assessment/start            // New: Start train/test session
GET    /api/assessment/:id/next-question // New: Get adaptive question
POST   /api/assessment/:id/submit       // New: Submit answer
POST   /api/assessment/:id/end          // New: End session, get summary
GET    /api/assessment/:id/summary      // New: Get session results

// Topics
GET    /api/topics                      // List all cognitive skills
GET    /api/topics/:id                  // Get single skill details
GET    /api/topics/:id/skills/:grade    // Get skill matrix for grade

// Questions (internal, not directly called by frontend)
POST   /api/question/generate           // Used by assessment controller
```

### Database Schema Changes

#### StudentTopicSkill (Updates Required)
```javascript
{
  studentId: String,
  topicId: String,
  masteryPercentage: Number,      // 0-100
  skillLevel: String,             // emerging, developing, competent, advanced
  currentDifficultyLevel: Number, // 1-60
  totalAttempts: Number,          // Track total questions
  trainAttempts: Number,          // NEW: Train mode count
  testAttempts: Number,           // NEW: Test mode count
  evidenceWindow: {
    recentAttempts: Number,
    recentCorrectCount: Number,
    averageScore: Number
  },
  lastAttemptAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### Assessment (New Fields)
```javascript
{
  // ... existing fields
  mode: String,                   // 'train' or 'test'
  studentId: String,
  topicId: String,
  masteryBefore: Number,          // NEW: Mastery at session start
  masteryAfter: Number,           // NEW: Mastery at session end
  questionIds: [String],          // NEW: Questions in this session
  status: String,                 // 'active', 'completed', 'abandoned'
  completedAt: Date
}
```

### Frontend Routes

```typescript
// Auth
/login
/signup

// Student Dashboard
/dashboard                         // Overview, recent activity
/progress                          // NEW: Skill tree with mastery

// Assessment
/assessment/train/:topicId         // NEW: Start training session
/assessment/test/:topicId          // NEW: Start test session
/assessment/active/:assessmentId   // NEW: Take assessment
/assessment/summary/:assessmentId  // NEW: Session results

// Profile
/profile                           // View/edit profile
/settings                          // Account settings
```

---

## METRICS & SUCCESS CRITERIA

### MVP Launch Success Metrics

**User Engagement:**
- [ ] 10 students complete full learning path for 1 skill
- [ ] Average session length: >10 minutes
- [ ] 70%+ completion rate for started sessions
- [ ] Students unlock at least 1 prerequisite-gated skill

**Technical Performance:**
- [ ] 99%+ uptime
- [ ] <2s average page load time
- [ ] <1s average API response time
- [ ] <5% error rate

**Learning Outcomes:**
- [ ] Students show measurable mastery improvement
- [ ] 60%+ students reach "competent" level in at least 1 skill
- [ ] Prerequisite system works (no false unlocks)
- [ ] Train mode questions easier than test mode (difficulty calibration)

---

## RISK MITIGATION

### Risk 1: AI Question Generation Fails
**Mitigation:** 
- Pre-generate question bank as fallback
- Cache successful questions
- Manual question creation tools for educators (v2)

### Risk 2: Mastery Calculation Bugs
**Mitigation:**
- Extensive unit tests for mastery logic
- Manual adjustment tools for admins
- Audit log for all mastery changes

### Risk 3: Students Game the System
**Mitigation:**
- Train mode has lower weight (0.5x)
- Detect patterns (e.g., rapid random answers)
- Adaptive difficulty prevents easy questions forever

### Risk 4: Prerequisites Too Strict
**Mitigation:**
- Admin override capability
- Prerequisite threshold configurable (default 70%, can adjust)
- "Challenge mode" to attempt locked skills (v2)

---

## APPENDIX: CODE SAMPLES

### Sample: Adaptive Difficulty Adjustment

```javascript
// cognitive-backend/api/helpers/difficultyAdapter.js

module.exports = {
  adjustDifficulty: function(currentLevel, recentPerformance, masteryLevel) {
    let newLevel = currentLevel;
    
    // Recent performance (last 5 questions)
    const avgScore = recentPerformance.reduce((sum, p) => sum + p.score, 0) / recentPerformance.length;
    
    // Adjust based on performance
    if (avgScore >= 0.9) {
      newLevel += 5; // Significant increase
    } else if (avgScore >= 0.8) {
      newLevel += 3; // Moderate increase
    } else if (avgScore < 0.5) {
      newLevel -= 3; // Make easier
    } else if (avgScore < 0.3) {
      newLevel -= 5; // Much easier
    }
    
    // Cap based on mastery level
    if (masteryLevel < 30 && newLevel > 20) {
      newLevel = 20; // Don't go too hard for novices
    } else if (masteryLevel < 70 && newLevel > 40) {
      newLevel = 40; // Cap intermediate difficulty
    }
    
    // Absolute bounds
    newLevel = Math.max(1, Math.min(60, newLevel));
    
    return newLevel;
  }
};
```

### Sample: Prerequisite Validation

```javascript
// cognitive-backend/api/policies/checkPrerequisites.js

module.exports = async function(req, res, proceed) {
  const { topicId } = req.params;
  const studentId = req.user.id;
  
  const access = await prerequisiteChecker.canAccessTopic(studentId, topicId);
  
  if (!access.allowed) {
    return res.forbidden({
      error: 'Prerequisite Not Met',
      message: access.reason,
      prerequisite: access.prerequisite,
      currentMastery: access.currentMastery,
      requiredMastery: 70
    });
  }
  
  return proceed();
};
```

---

## CONCLUSION

This MVP plan delivers:

✅ **Working Student Experience** - Can actually use the system  
✅ **Prerequisite-Based Progression** - Guided learning path  
✅ **Unified Train/Test Pattern** - Same code, different contexts  
✅ **Adaptive Learning** - Questions match student level  
✅ **Measurable Progress** - Mastery tracking that updates  
✅ **30-Day Timeline** - Focused, achievable scope  

**Key Principles:**
1. Keep existing architecture intact
2. Remove complexity, add functionality
3. Same pattern for training and testing
4. Prerequisites drive learning path
5. Ship working product, iterate later

**Next Steps:**
1. Review this plan with team
2. Set up project board (Trello/Jira)
3. Assign Week 1 tasks
4. Start Day 1 tomorrow

**Remember:** Perfect is the enemy of done. Ship MVP, learn from users, iterate.
