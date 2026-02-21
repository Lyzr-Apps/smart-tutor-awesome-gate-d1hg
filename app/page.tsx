'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Switch } from '@/components/ui/switch'
import { HiAcademicCap, HiBookOpen, HiLightBulb, HiSparkles, HiChatBubbleLeftRight, HiQuestionMarkCircle, HiCalendarDays, HiPaperAirplane, HiChevronDown, HiChevronUp, HiClock, HiCheckCircle, HiInformationCircle, HiExclamationTriangle, HiArrowPath, HiBolt, HiBeaker, HiCalculator, HiGlobeAlt, HiLanguage, HiComputerDesktop, HiDocumentText, HiRocketLaunch, HiStar } from 'react-icons/hi2'

// --- Agent IDs ---
const AI_TUTOR_AGENT_ID = '699966832361782dde9da3bc'
const DOUBT_SOLVER_AGENT_ID = '6999668382d9195c9e524b52'
const STUDY_PLANNER_AGENT_ID = '69996683bbc45d3372ca0b46'

// --- TypeScript Interfaces ---
interface TutorResponse {
  explanation: string
  follow_up_question: string
  difficulty_level: string
  encouragement: string
  practice_questions: string[]
}

interface DoubtResponse {
  answer: string
  steps: string[]
  key_concept: string
  additional_tip: string
}

interface DailyTask {
  day: string
  topic: string
  tasks: string
  duration: string
}

interface PlannerResponse {
  plan_title: string
  student_summary: string
  daily_tasks: DailyTask[]
  tips: string[]
  difficulty_level: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  data?: TutorResponse | null
}

interface DoubtEntry {
  question: string
  data: DoubtResponse | null
  error?: string
}

interface AgentInfo {
  id: string
  name: string
  description: string
}

const AGENTS: AgentInfo[] = [
  { id: AI_TUTOR_AGENT_ID, name: 'AI Tutor Agent', description: 'Interactive teaching with adaptive difficulty' },
  { id: DOUBT_SOLVER_AGENT_ID, name: 'Doubt Solver Agent', description: 'Step-by-step academic solutions' },
  { id: STUDY_PLANNER_AGENT_ID, name: 'Study Planner Agent', description: 'Personalized study plan creation' },
]

// --- Sample Data ---
const SAMPLE_CHAT: ChatMessage[] = [
  { role: 'user', content: 'Explain photosynthesis in simple terms' },
  {
    role: 'assistant',
    content: 'Here is your lesson on photosynthesis!',
    data: {
      explanation: 'Photosynthesis is the process by which green plants convert sunlight into food. Plants absorb carbon dioxide (CO2) from the air and water (H2O) from the soil. Using sunlight as energy, they combine these to produce glucose (C6H12O6) and release oxygen (O2) as a byproduct.\n\nThe overall equation is:\n**6CO2 + 6H2O + Light Energy -> C6H12O6 + 6O2**\n\nThis process occurs primarily in the chloroplasts of plant cells, which contain a green pigment called **chlorophyll**. Chlorophyll absorbs light energy, which drives the chemical reactions of photosynthesis.',
      follow_up_question: 'Can you explain what role chlorophyll plays in absorbing different wavelengths of light?',
      difficulty_level: 'beginner',
      encouragement: 'Great question! Understanding photosynthesis is key to biology. You are off to a wonderful start!',
      practice_questions: [
        'What are the two main reactants needed for photosynthesis?',
        'Where in the plant cell does photosynthesis primarily occur?',
        'What is the byproduct of photosynthesis that is essential for animal life?',
        'Write the balanced chemical equation for photosynthesis.',
      ],
    },
  },
  { role: 'user', content: 'What is the role of chlorophyll?' },
  {
    role: 'assistant',
    content: 'Let me explain chlorophyll in detail.',
    data: {
      explanation: 'Chlorophyll is the green pigment found in the chloroplasts of plant cells. It plays a crucial role in photosynthesis by absorbing light energy, primarily from the **blue** and **red** regions of the visible light spectrum, while reflecting **green** light -- which is why plants appear green.\n\nThere are two main types:\n- **Chlorophyll a**: The primary pigment that directly participates in the light reactions\n- **Chlorophyll b**: An accessory pigment that broadens the spectrum of light a plant can use\n\nWhen chlorophyll absorbs light, the energy excites electrons, which are then passed through a series of proteins called the **electron transport chain**. This process generates ATP and NADPH, which power the Calvin cycle to produce glucose.',
      follow_up_question: 'Do you know why leaves change color in autumn? Hint: it is related to chlorophyll!',
      difficulty_level: 'intermediate',
      encouragement: 'Excellent follow-up! You are building a strong understanding of plant biology. Keep this momentum going!',
      practice_questions: [
        'Why do plants appear green to our eyes?',
        'What is the difference between chlorophyll a and chlorophyll b?',
        'What happens to the electrons when chlorophyll absorbs light?',
      ],
    },
  },
]

const SAMPLE_DOUBTS: DoubtEntry[] = [
  {
    question: 'How do I solve quadratic equations?',
    data: {
      answer: 'Quadratic equations of the form ax^2 + bx + c = 0 can be solved using the quadratic formula: x = (-b +/- sqrt(b^2 - 4ac)) / 2a. You can also use factoring or completing the square methods depending on the equation.',
      steps: [
        'Identify the coefficients a, b, and c from the standard form ax^2 + bx + c = 0',
        'Calculate the discriminant: D = b^2 - 4ac',
        'If D > 0, there are two distinct real roots',
        'If D = 0, there is exactly one real root (repeated)',
        'If D < 0, the roots are complex numbers',
        'Apply the formula: x = (-b +/- sqrt(D)) / 2a',
        'Simplify to get the final answer(s)',
      ],
      key_concept: 'The Quadratic Formula: x = (-b +/- sqrt(b^2 - 4ac)) / 2a. The discriminant (b^2 - 4ac) determines the nature of roots.',
      additional_tip: 'Before using the quadratic formula, always check if the equation can be easily factored. Factoring is often faster! Also, remember to check your solutions by substituting them back into the original equation.',
    },
  },
  {
    question: 'What is Newton\'s third law of motion?',
    data: {
      answer: 'Newton\'s Third Law states: "For every action, there is an equal and opposite reaction." This means when object A exerts a force on object B, object B simultaneously exerts a force equal in magnitude but opposite in direction on object A.',
      steps: [
        'Understand that forces always occur in pairs (action-reaction pairs)',
        'The two forces act on different objects, not on the same object',
        'Both forces are equal in magnitude but opposite in direction',
        'These forces act simultaneously -- there is no time delay',
        'Example: When you push against a wall, the wall pushes back on you with equal force',
      ],
      key_concept: 'Action-Reaction Pairs: F(A on B) = -F(B on A). The forces always act on different objects and are simultaneous.',
      additional_tip: 'A common misconception is that action-reaction pairs cancel each other out. They do not, because they act on different objects! For example, when you walk, you push the ground backward (action), and the ground pushes you forward (reaction).',
    },
  },
]

const SAMPLE_PLAN: PlannerResponse = {
  plan_title: '10th Grade Mathematics - Board Exam Preparation Plan',
  student_summary: 'A Grade 10 student preparing for board exams with weak areas in Algebra and Trigonometry. The plan covers a 7-day intensive review period leading up to the exam.',
  daily_tasks: [
    { day: 'Day 1', topic: 'Algebra Basics', tasks: 'Review linear equations, practice 20 problems from textbook Chapter 3, complete worksheets on simultaneous equations', duration: '3 hours' },
    { day: 'Day 2', topic: 'Quadratic Equations', tasks: 'Study quadratic formula, factoring methods, complete 15 practice problems, review discriminant concepts', duration: '2.5 hours' },
    { day: 'Day 3', topic: 'Trigonometry Fundamentals', tasks: 'Memorize trigonometric ratios, practice sin/cos/tan problems, solve right triangle exercises', duration: '3 hours' },
    { day: 'Day 4', topic: 'Trigonometric Identities', tasks: 'Learn key identities, prove 10 identities, practice applying identities in problem solving', duration: '2.5 hours' },
    { day: 'Day 5', topic: 'Geometry & Mensuration', tasks: 'Review area and volume formulas, practice word problems, solve 15 mensuration problems', duration: '3 hours' },
    { day: 'Day 6', topic: 'Statistics & Probability', tasks: 'Practice mean, median, mode calculations, solve probability problems, complete mock test section', duration: '2 hours' },
    { day: 'Day 7', topic: 'Full Revision & Mock Test', tasks: 'Take a full-length mock test, review weak areas, summarize key formulas on flashcards', duration: '4 hours' },
  ],
  tips: [
    'Start each study session with a 5-minute review of the previous day\'s material to reinforce retention',
    'Use the Pomodoro technique: study for 25 minutes, take a 5-minute break',
    'Practice with previous year question papers for at least 2 of the 7 days',
    'Keep a formula sheet handy and review it before sleeping each night',
    'Stay hydrated and get at least 7-8 hours of sleep for optimal brain function',
  ],
  difficulty_level: 'intermediate',
}

// --- Markdown Renderer ---
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-white">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-100">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-slate-100">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-white">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-slate-300">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-slate-300">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-slate-300 leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// --- Difficulty Badge ---
function DifficultyBadge({ level }: { level: string }) {
  const normalized = (level ?? '').toLowerCase()
  let bgClass = 'bg-slate-600 text-slate-200'
  let icon = <HiSparkles className="w-3 h-3 mr-1" />
  if (normalized.includes('beginner')) {
    bgClass = 'bg-emerald-600/80 text-emerald-100'
    icon = <HiSparkles className="w-3 h-3 mr-1" />
  } else if (normalized.includes('intermediate')) {
    bgClass = 'bg-amber-600/80 text-amber-100'
    icon = <HiBolt className="w-3 h-3 mr-1" />
  } else if (normalized.includes('advanced')) {
    bgClass = 'bg-red-600/80 text-red-100'
    icon = <HiRocketLaunch className="w-3 h-3 mr-1" />
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${bgClass}`}>
      {icon}
      {level ?? 'Unknown'}
    </span>
  )
}

// --- Loading Skeleton ---
function LoadingSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full bg-slate-700" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-3/4 bg-slate-700" />
          <Skeleton className="h-4 w-1/2 bg-slate-700" />
        </div>
      </div>
      <Skeleton className="h-24 w-full bg-slate-700" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20 bg-slate-700" />
        <Skeleton className="h-8 w-24 bg-slate-700" />
      </div>
      <Skeleton className="h-16 w-full bg-slate-700" />
    </div>
  )
}

// --- Subject Chips ---
const SUBJECT_CHIPS = [
  { label: 'Math', icon: HiCalculator },
  { label: 'Science', icon: HiBeaker },
  { label: 'English', icon: HiLanguage },
  { label: 'History', icon: HiGlobeAlt },
  { label: 'Computer Science', icon: HiComputerDesktop },
]

// --- Learn Tab: Tutor Response Card ---
function TutorResponseCard({ data }: { data: TutorResponse }) {
  const [practiceOpen, setPracticeOpen] = useState(false)
  const practiceQuestions = Array.isArray(data?.practice_questions) ? data.practice_questions : []
  return (
    <div className="space-y-3 max-w-full">
      {/* Encouragement Banner */}
      {data?.encouragement && (
        <div className="flex items-start gap-2 bg-emerald-900/30 border border-emerald-700/40 rounded-lg p-3">
          <HiStar className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
          <p className="text-sm text-emerald-300">{data.encouragement}</p>
        </div>
      )}

      {/* Difficulty + Label */}
      {data?.difficulty_level && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 uppercase tracking-wider">Difficulty:</span>
          <DifficultyBadge level={data.difficulty_level} />
        </div>
      )}

      {/* Main Explanation */}
      {data?.explanation && (
        <Card className="bg-slate-800/80 border-slate-700/60">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <HiBookOpen className="w-4 h-4" />
              <span className="text-sm font-medium">Explanation</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {renderMarkdown(data.explanation)}
          </CardContent>
        </Card>
      )}

      {/* Follow-Up Question */}
      {data?.follow_up_question && (
        <div className="bg-indigo-900/30 border border-indigo-700/40 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <HiQuestionMarkCircle className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-indigo-400 mb-1">Think About This</p>
              <p className="text-sm text-indigo-200">{data.follow_up_question}</p>
            </div>
          </div>
        </div>
      )}

      {/* Practice Questions */}
      {practiceQuestions.length > 0 && (
        <Collapsible open={practiceOpen} onOpenChange={setPracticeOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center gap-2 w-full bg-slate-700/50 hover:bg-slate-700/80 border border-slate-600/40 rounded-lg p-3 transition-colors text-left">
              <HiDocumentText className="w-4 h-4 text-violet-400" />
              <span className="text-sm font-medium text-violet-300 flex-1">Practice Questions ({practiceQuestions.length})</span>
              {practiceOpen ? <HiChevronUp className="w-4 h-4 text-slate-400" /> : <HiChevronDown className="w-4 h-4 text-slate-400" />}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-2 space-y-2 pl-2">
              {practiceQuestions.map((q, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-slate-800/60 border border-slate-700/40 rounded-lg p-3">
                  <span className="text-xs font-bold text-violet-400 bg-violet-900/40 rounded-full w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">{idx + 1}</span>
                  <p className="text-sm text-slate-300">{q}</p>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  )
}

// --- Doubt Response Card ---
function DoubtResponseCard({ data }: { data: DoubtResponse }) {
  const steps = Array.isArray(data?.steps) ? data.steps : []
  return (
    <div className="space-y-3">
      {/* Direct Answer */}
      {data?.answer && (
        <Card className="bg-slate-800/80 border-amber-700/40">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center gap-2 text-amber-400">
              <HiCheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Answer</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {renderMarkdown(data.answer)}
          </CardContent>
        </Card>
      )}

      {/* Steps */}
      {steps.length > 0 && (
        <Card className="bg-slate-800/80 border-slate-700/60">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center gap-2 text-sky-400">
              <HiArrowPath className="w-4 h-4" />
              <span className="text-sm font-medium">Step-by-Step Solution</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3 relative">
                <div className="flex flex-col items-center shrink-0">
                  <span className="text-xs font-bold text-sky-300 bg-sky-900/50 border border-sky-700/40 rounded-full w-6 h-6 flex items-center justify-center">{idx + 1}</span>
                  {idx < steps.length - 1 && <div className="w-px h-full min-h-[12px] bg-sky-800/40 mt-1" />}
                </div>
                <p className="text-sm text-slate-300 pb-2">{formatInline(step)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Key Concept */}
      {data?.key_concept && (
        <div className="bg-amber-900/25 border border-amber-700/40 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <HiLightBulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-amber-400 mb-1">Key Concept</p>
              <p className="text-sm text-amber-200">{renderMarkdown(data.key_concept)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Additional Tip */}
      {data?.additional_tip && (
        <div className="bg-violet-900/25 border border-violet-700/40 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <HiInformationCircle className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-violet-400 mb-1">Tip</p>
              <p className="text-sm text-violet-200">{data.additional_tip}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-500 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================
// MAIN PAGE COMPONENT
// ============================================
export default function Page() {
  // --- Global State ---
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)

  // --- Learn Tab State ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [learnInput, setLearnInput] = useState('')
  const [learnLoading, setLearnLoading] = useState(false)
  const [learnError, setLearnError] = useState('')
  const chatEndRef = useRef<HTMLDivElement>(null)

  // --- Doubts Tab State ---
  const [doubtHistory, setDoubtHistory] = useState<DoubtEntry[]>([])
  const [doubtInput, setDoubtInput] = useState('')
  const [doubtLoading, setDoubtLoading] = useState(false)
  const [doubtError, setDoubtError] = useState('')
  const doubtEndRef = useRef<HTMLDivElement>(null)

  // --- Planner Tab State ---
  const [plannerForm, setPlannerForm] = useState({
    grade: '',
    subject: '',
    weakTopics: '',
    examDate: '',
  })
  const [studyPlan, setStudyPlan] = useState<PlannerResponse | null>(null)
  const [plannerLoading, setPlannerLoading] = useState(false)
  const [plannerError, setPlannerError] = useState('')

  // --- Scroll to bottom ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, learnLoading])

  useEffect(() => {
    doubtEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [doubtHistory, doubtLoading])

  // --- Displayed data (live vs sample) ---
  const displayedChat = showSampleData && chatMessages.length === 0 ? SAMPLE_CHAT : chatMessages
  const displayedDoubts = showSampleData && doubtHistory.length === 0 ? SAMPLE_DOUBTS : doubtHistory
  const displayedPlan = showSampleData && !studyPlan ? SAMPLE_PLAN : studyPlan

  // --- Learn Tab: Send Message ---
  const handleLearnSend = useCallback(async () => {
    const msg = learnInput.trim()
    if (!msg || learnLoading) return
    setLearnError('')
    setLearnInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: msg }])
    setLearnLoading(true)
    setActiveAgentId(AI_TUTOR_AGENT_ID)

    try {
      const result = await callAIAgent(msg, AI_TUTOR_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result as TutorResponse | undefined
        setChatMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: data?.explanation ?? result?.response?.message ?? 'Response received.',
            data: data ?? null,
          },
        ])
      } else {
        setLearnError(result?.error ?? 'Failed to get response. Please try again.')
        setChatMessages(prev => [
          ...prev,
          { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', data: null },
        ])
      }
    } catch {
      setLearnError('Network error. Please check your connection.')
    } finally {
      setLearnLoading(false)
      setActiveAgentId(null)
    }
  }, [learnInput, learnLoading])

  // --- Doubts Tab: Ask Doubt ---
  const handleDoubtSend = useCallback(async (overrideMsg?: string) => {
    const msg = (overrideMsg ?? doubtInput).trim()
    if (!msg || doubtLoading) return
    setDoubtError('')
    if (!overrideMsg) setDoubtInput('')
    setDoubtLoading(true)
    setActiveAgentId(DOUBT_SOLVER_AGENT_ID)

    try {
      const result = await callAIAgent(msg, DOUBT_SOLVER_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result as DoubtResponse | undefined
        setDoubtHistory(prev => [...prev, { question: msg, data: data ?? null }])
      } else {
        setDoubtHistory(prev => [...prev, { question: msg, data: null, error: result?.error ?? 'Failed to resolve doubt.' }])
        setDoubtError(result?.error ?? 'Failed to resolve doubt.')
      }
    } catch {
      setDoubtError('Network error. Please check your connection.')
    } finally {
      setDoubtLoading(false)
      setActiveAgentId(null)
    }
  }, [doubtInput, doubtLoading])

  // --- Planner Tab: Create Plan ---
  const handleCreatePlan = useCallback(async () => {
    if (plannerLoading) return
    setPlannerError('')
    const { grade, subject, weakTopics, examDate } = plannerForm
    if (!grade || !subject) {
      setPlannerError('Please select at least a grade and subject.')
      return
    }
    const message = `Create a study plan for a ${grade} student studying ${subject}. ${weakTopics ? `Weak topics: ${weakTopics}.` : ''} ${examDate ? `Exam date: ${examDate}.` : ''} Please provide a detailed day-by-day plan.`
    setPlannerLoading(true)
    setActiveAgentId(STUDY_PLANNER_AGENT_ID)

    try {
      const result = await callAIAgent(message, STUDY_PLANNER_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result as PlannerResponse | undefined
        setStudyPlan(data ?? null)
      } else {
        setPlannerError(result?.error ?? 'Failed to generate study plan.')
      }
    } catch {
      setPlannerError('Network error. Please check your connection.')
    } finally {
      setPlannerLoading(false)
      setActiveAgentId(null)
    }
  }, [plannerForm, plannerLoading])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-slate-100">
        {/* ========== HEADER ========== */}
        <header className="sticky top-0 z-50 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-xl">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <HiAcademicCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">EduMentor AI</h1>
                <p className="text-xs text-slate-400">Your AI-Powered Learning Companion</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-slate-400 cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
            </div>
          </div>
        </header>

        {/* ========== MAIN CONTENT ========== */}
        <main className="max-w-5xl mx-auto px-4 py-6">
          <Tabs defaultValue="learn" className="w-full">
            <TabsList className="w-full max-w-md mx-auto grid grid-cols-3 bg-slate-800/80 border border-slate-700/50 mb-6">
              <TabsTrigger value="learn" className="data-[state=active]:bg-emerald-600/80 data-[state=active]:text-white gap-1.5 text-xs sm:text-sm">
                <HiChatBubbleLeftRight className="w-4 h-4" />
                <span className="hidden sm:inline">Learn</span>
              </TabsTrigger>
              <TabsTrigger value="doubts" className="data-[state=active]:bg-amber-600/80 data-[state=active]:text-white gap-1.5 text-xs sm:text-sm">
                <HiQuestionMarkCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Doubts</span>
              </TabsTrigger>
              <TabsTrigger value="planner" className="data-[state=active]:bg-violet-600/80 data-[state=active]:text-white gap-1.5 text-xs sm:text-sm">
                <HiCalendarDays className="w-4 h-4" />
                <span className="hidden sm:inline">Study Planner</span>
              </TabsTrigger>
            </TabsList>

            {/* ==================== LEARN TAB ==================== */}
            <TabsContent value="learn">
              <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl overflow-hidden">
                <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center gap-2 border-b border-slate-700/40">
                  <HiBookOpen className="w-5 h-5 text-emerald-400" />
                  <div>
                    <CardTitle className="text-base text-white">Interactive Lessons</CardTitle>
                    <CardDescription className="text-xs text-slate-400">Ask anything and learn with AI-guided explanations</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Chat Messages Area */}
                  <ScrollArea className="h-[calc(100vh-340px)] min-h-[400px]">
                    <div className="p-4 space-y-4">
                      {displayedChat.length === 0 && !learnLoading && (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                          <div className="w-16 h-16 rounded-2xl bg-emerald-900/30 border border-emerald-700/30 flex items-center justify-center mb-4">
                            <HiAcademicCap className="w-8 h-8 text-emerald-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-white mb-2">Ready to Learn?</h3>
                          <p className="text-sm text-slate-400 max-w-sm mb-4">Ask me about any topic and I will teach you step by step with interactive explanations and practice questions.</p>
                          <div className="flex flex-wrap gap-2 justify-center">
                            {['Explain photosynthesis', 'Teach me about gravity', 'What is DNA?'].map((suggestion) => (
                              <button key={suggestion} onClick={() => { setLearnInput(suggestion) }} className="text-xs bg-slate-700/60 hover:bg-emerald-700/40 border border-slate-600/40 hover:border-emerald-600/40 text-slate-300 hover:text-emerald-200 rounded-full px-3 py-1.5 transition-all">
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {displayedChat.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          {msg.role === 'user' ? (
                            <div className="max-w-[80%]">
                              <div className="bg-indigo-600/80 text-white rounded-2xl rounded-br-md px-4 py-2.5 text-sm shadow-md">
                                {msg.content}
                              </div>
                            </div>
                          ) : (
                            <div className="max-w-[90%] w-full">
                              <div className="flex items-start gap-2">
                                <div className="w-7 h-7 rounded-full bg-emerald-600/80 flex items-center justify-center shrink-0 mt-1">
                                  <HiSparkles className="w-3.5 h-3.5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  {msg.data ? (
                                    <TutorResponseCard data={msg.data as TutorResponse} />
                                  ) : (
                                    <div className="bg-slate-800/80 border border-slate-700/40 rounded-2xl rounded-bl-md px-4 py-2.5">
                                      {renderMarkdown(msg.content)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}

                      {learnLoading && (
                        <div className="flex justify-start">
                          <div className="max-w-[90%] w-full">
                            <div className="flex items-start gap-2">
                              <div className="w-7 h-7 rounded-full bg-emerald-600/80 flex items-center justify-center shrink-0 mt-1">
                                <HiSparkles className="w-3.5 h-3.5 text-white animate-spin" />
                              </div>
                              <div className="flex-1">
                                <LoadingSkeleton />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {learnError && (
                        <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/40 rounded-lg p-3 text-sm text-red-300">
                          <HiExclamationTriangle className="w-4 h-4 shrink-0" />
                          {learnError}
                        </div>
                      )}

                      <div ref={chatEndRef} />
                    </div>
                  </ScrollArea>

                  {/* Input Bar */}
                  <div className="p-3 border-t border-slate-700/40 bg-slate-900/50">
                    <form onSubmit={(e) => { e.preventDefault(); handleLearnSend() }} className="flex gap-2">
                      <Input
                        value={learnInput}
                        onChange={(e) => setLearnInput(e.target.value)}
                        placeholder="Ask me anything... e.g., Explain photosynthesis"
                        className="flex-1 bg-slate-800/80 border-slate-700/60 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500/50"
                        disabled={learnLoading}
                      />
                      <Button type="submit" disabled={learnLoading || !learnInput.trim()} className="bg-emerald-600 hover:bg-emerald-500 text-white shrink-0">
                        <HiPaperAirplane className="w-4 h-4" />
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ==================== DOUBTS TAB ==================== */}
            <TabsContent value="doubts">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Main Q&A Area */}
                <div className="lg:col-span-2">
                  <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl overflow-hidden">
                    <CardHeader className="pb-2 pt-4 px-4 border-b border-slate-700/40">
                      <div className="flex items-center gap-2">
                        <HiLightBulb className="w-5 h-5 text-amber-400" />
                        <div>
                          <CardTitle className="text-base text-white">Doubt Solver</CardTitle>
                          <CardDescription className="text-xs text-slate-400">Get instant step-by-step solutions to your questions</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      {/* Quick Subject Chips */}
                      <div className="px-4 pt-3 pb-1 flex flex-wrap gap-2">
                        {SUBJECT_CHIPS.map((chip) => {
                          const Icon = chip.icon
                          return (
                            <button key={chip.label} onClick={() => setDoubtInput(`Help me with a ${chip.label} problem: `)} className="flex items-center gap-1.5 text-xs bg-slate-700/50 hover:bg-amber-700/30 border border-slate-600/40 hover:border-amber-600/40 text-slate-300 hover:text-amber-200 rounded-full px-3 py-1.5 transition-all">
                              <Icon className="w-3.5 h-3.5" />
                              {chip.label}
                            </button>
                          )
                        })}
                      </div>

                      {/* Input */}
                      <div className="px-4 py-3">
                        <form onSubmit={(e) => { e.preventDefault(); handleDoubtSend() }} className="flex gap-2">
                          <Input
                            value={doubtInput}
                            onChange={(e) => setDoubtInput(e.target.value)}
                            placeholder="Ask your doubt... e.g., How do I solve quadratic equations?"
                            className="flex-1 bg-slate-800/80 border-slate-700/60 text-white placeholder:text-slate-500 focus-visible:ring-amber-500/50"
                            disabled={doubtLoading}
                          />
                          <Button type="submit" disabled={doubtLoading || !doubtInput.trim()} className="bg-amber-600 hover:bg-amber-500 text-white shrink-0">
                            <HiPaperAirplane className="w-4 h-4" />
                          </Button>
                        </form>
                      </div>

                      <Separator className="bg-slate-700/40" />

                      {/* Responses */}
                      <ScrollArea className="h-[calc(100vh-380px)] min-h-[350px]">
                        <div className="p-4 space-y-4">
                          {displayedDoubts.length === 0 && !doubtLoading && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                              <div className="w-16 h-16 rounded-2xl bg-amber-900/30 border border-amber-700/30 flex items-center justify-center mb-4">
                                <HiQuestionMarkCircle className="w-8 h-8 text-amber-400" />
                              </div>
                              <h3 className="text-lg font-semibold text-white mb-2">Got a Doubt?</h3>
                              <p className="text-sm text-slate-400 max-w-sm">Type your question above or select a subject chip to get started. I will break down the solution step by step.</p>
                            </div>
                          )}

                          {displayedDoubts.map((entry, idx) => (
                            <div key={idx} className="space-y-3">
                              {/* User's question */}
                              <div className="flex items-start gap-2">
                                <div className="w-6 h-6 rounded-full bg-indigo-600/80 flex items-center justify-center shrink-0 mt-0.5">
                                  <span className="text-xs font-bold text-white">Q</span>
                                </div>
                                <p className="text-sm font-medium text-white bg-indigo-900/30 border border-indigo-700/30 rounded-lg px-3 py-2 flex-1">{entry.question}</p>
                              </div>
                              {/* Response */}
                              {entry.data ? (
                                <div className="ml-8">
                                  <DoubtResponseCard data={entry.data} />
                                </div>
                              ) : entry.error ? (
                                <div className="ml-8 flex items-center gap-2 bg-red-900/30 border border-red-700/40 rounded-lg p-3 text-sm text-red-300">
                                  <HiExclamationTriangle className="w-4 h-4 shrink-0" />
                                  {entry.error}
                                </div>
                              ) : null}
                              {idx < displayedDoubts.length - 1 && <Separator className="bg-slate-700/30 mt-4" />}
                            </div>
                          ))}

                          {doubtLoading && (
                            <div className="ml-8">
                              <LoadingSkeleton />
                            </div>
                          )}

                          {doubtError && !doubtLoading && (
                            <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/40 rounded-lg p-3 text-sm text-red-300">
                              <HiExclamationTriangle className="w-4 h-4 shrink-0" />
                              {doubtError}
                            </div>
                          )}

                          <div ref={doubtEndRef} />
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>

                {/* Sidebar - Recent Doubts */}
                <div className="lg:col-span-1">
                  <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl">
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className="text-sm text-slate-300 flex items-center gap-2">
                        <HiClock className="w-4 h-4 text-slate-400" />
                        Recent Doubts
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-3 pb-3">
                      {displayedDoubts.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">Your doubt history will appear here.</p>
                      ) : (
                        <div className="space-y-2 max-h-[400px] overflow-y-auto">
                          {displayedDoubts.map((entry, idx) => (
                            <button key={idx} onClick={() => setDoubtInput(entry.question)} className="w-full text-left bg-slate-700/40 hover:bg-slate-700/70 border border-slate-600/30 rounded-lg p-2.5 transition-colors group">
                              <p className="text-xs text-slate-300 group-hover:text-white line-clamp-2">{entry.question}</p>
                              {entry.data?.key_concept && (
                                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{entry.data.key_concept}</p>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* ==================== STUDY PLANNER TAB ==================== */}
            <TabsContent value="planner">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Form */}
                <div className="lg:col-span-1">
                  <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl">
                    <CardHeader className="pb-3 pt-4 px-4">
                      <div className="flex items-center gap-2">
                        <HiCalendarDays className="w-5 h-5 text-violet-400" />
                        <div>
                          <CardTitle className="text-base text-white">Create Your Plan</CardTitle>
                          <CardDescription className="text-xs text-slate-400">Fill in your details to get a personalized study plan</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="px-4 pb-4 space-y-4">
                      {/* Grade */}
                      <div className="space-y-1.5">
                        <Label className="text-xs text-slate-300">Grade / Class *</Label>
                        <Select value={plannerForm.grade} onValueChange={(val) => setPlannerForm(prev => ({ ...prev, grade: val }))}>
                          <SelectTrigger className="bg-slate-800/80 border-slate-700/60 text-white">
                            <SelectValue placeholder="Select grade" />
                          </SelectTrigger>
                          <SelectContent>
                            {['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'College Freshman', 'College Sophomore'].map((g) => (
                              <SelectItem key={g} value={g}>{g}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Subject */}
                      <div className="space-y-1.5">
                        <Label className="text-xs text-slate-300">Subject *</Label>
                        <Select value={plannerForm.subject} onValueChange={(val) => setPlannerForm(prev => ({ ...prev, subject: val }))}>
                          <SelectTrigger className="bg-slate-800/80 border-slate-700/60 text-white">
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                          <SelectContent>
                            {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Geography', 'Computer Science', 'Economics'].map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Weak Topics */}
                      <div className="space-y-1.5">
                        <Label className="text-xs text-slate-300">Weak Topics</Label>
                        <Textarea
                          value={plannerForm.weakTopics}
                          onChange={(e) => setPlannerForm(prev => ({ ...prev, weakTopics: e.target.value }))}
                          placeholder="e.g., Algebra, Trigonometry, Calculus..."
                          className="bg-slate-800/80 border-slate-700/60 text-white placeholder:text-slate-500 min-h-[60px] resize-none"
                          rows={2}
                        />
                      </div>

                      {/* Exam Date */}
                      <div className="space-y-1.5">
                        <Label className="text-xs text-slate-300">Exam Date</Label>
                        <Input
                          type="date"
                          value={plannerForm.examDate}
                          onChange={(e) => setPlannerForm(prev => ({ ...prev, examDate: e.target.value }))}
                          className="bg-slate-800/80 border-slate-700/60 text-white"
                        />
                      </div>

                      {plannerError && (
                        <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/40 rounded-lg p-2.5 text-xs text-red-300">
                          <HiExclamationTriangle className="w-3.5 h-3.5 shrink-0" />
                          {plannerError}
                        </div>
                      )}

                      <Button onClick={handleCreatePlan} disabled={plannerLoading} className="w-full bg-violet-600 hover:bg-violet-500 text-white">
                        {plannerLoading ? (
                          <span className="flex items-center gap-2">
                            <HiArrowPath className="w-4 h-4 animate-spin" />
                            Creating Plan...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <HiRocketLaunch className="w-4 h-4" />
                            Create Study Plan
                          </span>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Plan Display */}
                <div className="lg:col-span-2">
                  {plannerLoading ? (
                    <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl">
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <HiArrowPath className="w-5 h-5 text-violet-400 animate-spin" />
                            <span className="text-sm text-slate-300">Generating your personalized study plan...</span>
                          </div>
                          <Skeleton className="h-8 w-2/3 bg-slate-700" />
                          <Skeleton className="h-16 w-full bg-slate-700" />
                          <div className="grid grid-cols-2 gap-3">
                            <Skeleton className="h-24 bg-slate-700" />
                            <Skeleton className="h-24 bg-slate-700" />
                          </div>
                          <Skeleton className="h-40 w-full bg-slate-700" />
                        </div>
                      </CardContent>
                    </Card>
                  ) : displayedPlan ? (
                    <div className="space-y-4">
                      {/* Plan Title & Summary */}
                      <Card className="bg-slate-800/50 border-violet-700/40 shadow-xl">
                        <CardHeader className="pb-2 pt-4 px-4">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <CardTitle className="text-lg text-white flex items-center gap-2">
                              <HiDocumentText className="w-5 h-5 text-violet-400" />
                              {displayedPlan?.plan_title ?? 'Study Plan'}
                            </CardTitle>
                            {displayedPlan?.difficulty_level && (
                              <DifficultyBadge level={displayedPlan.difficulty_level} />
                            )}
                          </div>
                        </CardHeader>
                        {displayedPlan?.student_summary && (
                          <CardContent className="px-4 pb-4">
                            <div className="bg-violet-900/20 border border-violet-700/30 rounded-lg p-3">
                              <p className="text-sm text-violet-200">{displayedPlan.student_summary}</p>
                            </div>
                          </CardContent>
                        )}
                      </Card>

                      {/* Daily Tasks Table */}
                      {Array.isArray(displayedPlan?.daily_tasks) && displayedPlan.daily_tasks.length > 0 && (
                        <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl overflow-hidden">
                          <CardHeader className="pb-2 pt-4 px-4">
                            <CardTitle className="text-sm text-slate-300 flex items-center gap-2">
                              <HiCalendarDays className="w-4 h-4 text-violet-400" />
                              Daily Schedule
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-0">
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b border-slate-700/40 bg-slate-900/50">
                                    <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider w-[80px]">Day</th>
                                    <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider w-[140px]">Topic</th>
                                    <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider">Tasks</th>
                                    <th className="text-left px-4 py-2.5 text-xs font-medium text-slate-400 uppercase tracking-wider w-[90px]">Duration</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {displayedPlan.daily_tasks.map((task, idx) => (
                                    <tr key={idx} className="border-b border-slate-700/20 hover:bg-slate-700/20 transition-colors">
                                      <td className="px-4 py-3">
                                        <span className="text-xs font-semibold text-violet-400 bg-violet-900/40 border border-violet-700/30 rounded-md px-2 py-1">{task?.day ?? ''}</span>
                                      </td>
                                      <td className="px-4 py-3 text-sm font-medium text-white">{task?.topic ?? ''}</td>
                                      <td className="px-4 py-3 text-sm text-slate-300">{task?.tasks ?? ''}</td>
                                      <td className="px-4 py-3">
                                        <span className="flex items-center gap-1 text-xs text-slate-400">
                                          <HiClock className="w-3 h-3" />
                                          {task?.duration ?? ''}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Tips */}
                      {Array.isArray(displayedPlan?.tips) && displayedPlan.tips.length > 0 && (
                        <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl">
                          <CardHeader className="pb-2 pt-4 px-4">
                            <CardTitle className="text-sm text-slate-300 flex items-center gap-2">
                              <HiLightBulb className="w-4 h-4 text-amber-400" />
                              Study Tips
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="px-4 pb-4 space-y-2">
                            {displayedPlan.tips.map((tip, idx) => (
                              <div key={idx} className="flex items-start gap-2.5 bg-slate-700/30 border border-slate-600/30 rounded-lg p-3">
                                <HiCheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                                <p className="text-sm text-slate-300">{tip}</p>
                              </div>
                            ))}
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  ) : (
                    <Card className="bg-slate-800/50 border-slate-700/50 shadow-xl">
                      <CardContent className="p-0">
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                          <div className="w-16 h-16 rounded-2xl bg-violet-900/30 border border-violet-700/30 flex items-center justify-center mb-4">
                            <HiCalendarDays className="w-8 h-8 text-violet-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-white mb-2">Create a Study Plan</h3>
                          <p className="text-sm text-slate-400 max-w-sm">Fill in your details on the left and click &quot;Create Study Plan&quot; to get a personalized daily schedule tailored to your needs.</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>

        {/* ========== AGENT STATUS FOOTER ========== */}
        <footer className="border-t border-slate-700/40 bg-slate-900/60 backdrop-blur-sm mt-8">
          <div className="max-w-5xl mx-auto px-4 py-3">
            <div className="flex items-center gap-2 mb-2">
              <HiBolt className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Powered By</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {AGENTS.map((agent) => (
                <div key={agent.id} className={`flex items-center gap-2 rounded-lg px-3 py-2 border transition-colors ${activeAgentId === agent.id ? 'bg-indigo-900/30 border-indigo-600/50' : 'bg-slate-800/40 border-slate-700/30'}`}>
                  <div className={`w-2 h-2 rounded-full ${activeAgentId === agent.id ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`} />
                  <div className="min-w-0">
                    <p className={`text-xs font-medium truncate ${activeAgentId === agent.id ? 'text-indigo-300' : 'text-slate-400'}`}>{agent.name}</p>
                    <p className="text-xs text-slate-600 truncate">{agent.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
