import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Menu,
  Maximize2,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
  UtensilsCrossed,
  Volume2,
  X,
} from 'lucide-react'
import './App.css'
import './theme.css'
import { ActivityHeading } from './components/ActivityHeading'
import { VocabularyArtwork } from './components/VocabularyArtwork'
import {
  complaintSentences,
  dialogue,
  languageGroups,
  neighbourPairs,
  quizQuestions,
  slides,
  vocabulary,
} from './data/lesson'

const STORAGE_KEY = 'bec-common-complaints-progress-v1'

type StoredProgress = {
  currentSlide: number
  completed: number[]
  matchAnswers: number[]
  quizAnswers: string[]
  sentenceAnswers: string[][]
  vocabularyKnown: string[]
  elapsed: number
}

const initialProgress: StoredProgress = {
  currentSlide: 1,
  completed: [],
  matchAnswers: [-1, -1, -1, -1, -1],
  quizAnswers: [],
  sentenceAnswers: [],
  vocabularyKnown: [],
  elapsed: 0,
}

function readProgress(): StoredProgress {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialProgress
    const parsed: Partial<StoredProgress> = JSON.parse(saved)
    return {
      currentSlide: Number.isInteger(parsed.currentSlide) && parsed.currentSlide! >= 1 && parsed.currentSlide! <= 7
        ? parsed.currentSlide!
        : initialProgress.currentSlide,
      completed: Array.isArray(parsed.completed)
        ? parsed.completed.filter((slide) => Number.isInteger(slide) && slide >= 1 && slide <= 7)
        : initialProgress.completed,
      matchAnswers: Array.isArray(parsed.matchAnswers)
        ? [
            ...parsed.matchAnswers
              .slice(0, neighbourPairs.length)
              .map((answer) => Number.isInteger(answer) && answer >= -1 && answer < neighbourPairs.length ? answer : -1),
            ...initialProgress.matchAnswers.slice(parsed.matchAnswers.length),
          ]
        : initialProgress.matchAnswers,
      quizAnswers: Array.isArray(parsed.quizAnswers)
        ? parsed.quizAnswers.slice(0, quizQuestions.length).map((answer) => typeof answer === 'string' ? answer : '')
        : initialProgress.quizAnswers,
      sentenceAnswers: Array.isArray(parsed.sentenceAnswers)
        ? parsed.sentenceAnswers.slice(0, complaintSentences.length).map((answer) =>
            Array.isArray(answer) ? answer.filter((word): word is string => typeof word === 'string') : [],
          )
        : initialProgress.sentenceAnswers,
      vocabularyKnown: Array.isArray(parsed.vocabularyKnown)
        ? parsed.vocabularyKnown.filter((word) => vocabulary.some((entry) => entry.word === word))
        : initialProgress.vocabularyKnown,
      elapsed: Number.isFinite(parsed.elapsed) && parsed.elapsed! >= 0 ? parsed.elapsed! : initialProgress.elapsed,
    }
  } catch {
    return initialProgress
  }
}

function speakerVoice(speaker: string) {
  if (!('speechSynthesis' in window)) return undefined
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('en'))
  const preferred = speaker === 'Waiter'
    ? /david|mark|male|guy|daniel/i
    : /zira|female|samantha|jenny|aria/i
  return voices.find((voice) => preferred.test(voice.name))
    ?? voices.find((voice) => voice.name !== voices[0]?.name)
    ?? voices[0]
}

function speak(text: string, speaker?: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.88
  if (speaker) utterance.voice = speakerVoice(speaker) ?? null
  window.speechSynthesis.speak(utterance)
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${minutes}:${remainder.toString().padStart(2, '0')}`
}

function App() {
  const [progress, setProgress] = useState<StoredProgress>(readProgress)
  const [menuOpen, setMenuOpen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [transitionDirection, setTransitionDirection] = useState(1)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
        setStorageError(false)
      } catch {
        setStorageError(true)
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [progress])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((current) => ({ ...current, elapsed: current.elapsed + 1 }))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const goToSlide = (slide: number) => {
    setTransitionDirection(slide < progress.currentSlide ? -1 : 1)
    setProgress((current) => ({ ...current, currentSlide: Math.min(7, Math.max(1, slide)) }))
    setMenuOpen(false)
  }

  const completeSlide = useCallback((slide: number) => {
    setProgress((current) => ({
      ...current,
      completed: current.completed.includes(slide) ? current.completed : [...current.completed, slide],
    }))
  }, [])
  const completeWarmup = useCallback(() => completeSlide(2), [completeSlide])
  const completeDialogue = useCallback(() => completeSlide(3), [completeSlide])
  const completeQuiz = useCallback(() => completeSlide(4), [completeSlide])
  const completeVocabulary = useCallback(() => completeSlide(5), [completeSlide])
  const completeLanguage = useCallback(() => completeSlide(6), [completeSlide])
  const completeSentencePractice = useCallback(() => completeSlide(7), [completeSlide])

  const resetLesson = () => {
    setProgress(initialProgress)
    localStorage.removeItem(STORAGE_KEY)
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      setFullscreenError('Fullscreen is unavailable in this browser context.')
      window.setTimeout(() => setFullscreenError(''), 3500)
    }
  }

  const activeSlide = slides.find((slide) => slide.id === progress.currentSlide)!
  const progressPercent = Math.round((progress.completed.length / 7) * 100)

  return (
    <div className="lesson-app">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => goToSlide(1)} aria-label="Return to slide 1">
          <span className="brand-mark"><img src="/boston.png" alt="" /></span>
          <span className="brand-copy">
            <strong>Boston</strong>
            <small>English Center</small>
          </span>
        </button>

        <div className="topbar-progress" aria-label={`Lesson progress ${progressPercent}%`}>
          <span className="topbar-progress-label">Lesson progress</span>
          <div className="topbar-progress-track"><span style={{ width: `${progressPercent}%` }} /></div>
          <strong>{progressPercent}%</strong>
        </div>

        <div className="topbar-actions">
          <button className="mobile-menu" type="button" onClick={() => setMenuOpen(true)} aria-label="Open slide navigation">
            <Menu size={20} />
          </button>
          <button className="outline-button" type="button" onClick={resetLesson}>
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
          <button className="outline-button" type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
            <Maximize2 size={16} />
            <span>Fullscreen</span>
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className={`slide-rail ${menuOpen ? 'open' : ''}`}>
          <div className="rail-heading">
            <div>
              <span>UNIT 4 · LESSON 2</span>
              <strong>Common Complaints</strong>
            </div>
            <button className="rail-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation">
              <X size={18} />
            </button>
          </div>

          <nav aria-label="Lesson slides">
            {slides.map((slide) => {
              const complete = progress.completed.includes(slide.id)
              return (
                <button
                  type="button"
                  key={slide.id}
                  className={`rail-item ${progress.currentSlide === slide.id ? 'active' : ''}`}
                  onClick={() => goToSlide(slide.id)}
                >
                  <span className={`rail-number ${complete ? 'complete' : ''}`}>
                    {complete ? <Check size={14} /> : slide.id.toString().padStart(2, '0')}
                  </span>
                  <span className="rail-copy">
                    <small>SLIDE {slide.id}</small>
                    <strong>{slide.shortTitle}</strong>
                  </span>
                </button>
              )
            })}
          </nav>
        </aside>
        {menuOpen && <button className="rail-backdrop" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

        <main className="lesson-stage">
          <div className="stage-toolbar">
            <div className="breadcrumb">
              <span>Free English Lessons</span>
              <ChevronRight size={14} />
              <strong>Unit 4 · Lesson 2</strong>
            </div>
            <div className="slide-controls">
              <button type="button" onClick={() => goToSlide(progress.currentSlide - 1)} disabled={progress.currentSlide === 1}>
                <ChevronLeft size={18} />
                <span>Previous</span>
              </button>
              <span className="slide-count">{progress.currentSlide} / 7</span>
              <button type="button" onClick={() => goToSlide(progress.currentSlide + 1)} disabled={progress.currentSlide === 7}>
                <span>Next</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="lesson-title-row">
            <div>
              <span className="slide-kicker">{activeSlide.eyebrow}</span>
              <h1>{activeSlide.title}</h1>
            </div>
            {fullscreenError && <p className="status-message" role="status">{fullscreenError}</p>}
            {storageError && <p className="status-message" role="status">Progress could not be saved in this browser session.</p>}
            <div className="elapsed-pill"><Clock3 size={15} /> {formatTime(progress.elapsed)}</div>
          </div>

          <AnimatePresence mode="wait">
            <motion.section
              className="slide-card"
              key={progress.currentSlide}
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : transitionDirection * 72, scale: prefersReducedMotion ? 1 : 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: prefersReducedMotion ? 0 : transitionDirection * -56 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.46, ease: [0.22, 1, 0.36, 1] }}
            >
              {progress.currentSlide === 1 && <CoverSlide onStart={() => { completeSlide(1); goToSlide(2) }} />}
              {progress.currentSlide === 2 && (
                <MatchSlide
                  answers={progress.matchAnswers}
                  setAnswers={(matchAnswers) => setProgress((current) => ({ ...current, matchAnswers }))}
                  onComplete={completeWarmup}
                />
              )}
              {progress.currentSlide === 3 && <DialogueSlide onComplete={completeDialogue} />}
              {progress.currentSlide === 4 && (
                <QuizSlide
                  answers={progress.quizAnswers}
                  setAnswers={(quizAnswers) => setProgress((current) => ({ ...current, quizAnswers }))}
                  onComplete={completeQuiz}
                />
              )}
              {progress.currentSlide === 5 && (
                <VocabularySlide
                  known={progress.vocabularyKnown}
                  setKnown={(vocabularyKnown) => setProgress((current) => ({ ...current, vocabularyKnown }))}
                  onComplete={completeVocabulary}
                />
              )}
              {progress.currentSlide === 6 && <LanguageSlide onComplete={completeLanguage} />}
              {progress.currentSlide === 7 && (
                <SentenceSlide
                  answers={progress.sentenceAnswers}
                  setAnswers={(sentenceAnswers) => setProgress((current) => ({ ...current, sentenceAnswers }))}
                  onComplete={completeSentencePractice}
                />
              )}
            </motion.section>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

function CoverSlide({ onStart }: { onStart: () => void }) {
  return (
    <div className="cover-slide">
      <motion.div
        className="cover-content"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
      >
        <span className="lesson-badge"><span className="badge-dot" /> LESSON 2</span>
        <p className="cover-unit">A2 ADVANCED <span /> UNIT 4</p>
        <h2>Restaurant<br /><em>Complaints</em></h2>
        <div className="cover-divider" />
        <button className="primary-button" type="button" onClick={onStart}>
          Start the lesson
          <ArrowRight size={19} />
        </button>
      </motion.div>
      <motion.div
        className="cover-visual"
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.05, ease: 'easeOut' }}
      >
        <img
          className="cover-photo"
          src="/assets/restaurant-feature.jpg"
          alt="A warmly lit contemporary restaurant dining room"
          fetchPriority="high"
        />
        <div className="cover-photo-shade" />
        <div className="cover-photo-caption">
          <span>UNIT 04 <i /> LESSON 02</span>
          <strong>COMMON<br />COMPLAINTS</strong>
          <div><span className="caption-line" /><small>ENGLISH FOR EVERYDAY LIFE</small></div>
        </div>
        <motion.div
          className="cover-photo-stamp"
          initial={{ opacity: 0, y: 14, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -4 }}
          transition={{ duration: 0.5, delay: 0.55 }}
        >
          <UtensilsCrossed size={17} />
          <span>LISTEN · RESPOND · RESOLVE</span>
        </motion.div>
        <div className="cover-image-credit">PHOTO · UNSPLASH</div>
      </motion.div>
    </div>
  )
}

function MatchSlide({
  answers,
  setAnswers,
  onComplete,
}: {
  answers: number[]
  setAnswers: (answers: number[]) => void
  onComplete: () => void
}) {
  const [selectedComplaint, setSelectedComplaint] = useState<number | null>(null)
  const [responseOrder] = useState(() => neighbourPairs.map((_, index) => index).sort(() => Math.random() - 0.5))
  const correct = answers.filter((answer, index) => answer === index).length

  const assignResponse = (complaintIndex: number, responseIndex: number) => {
    if (responseIndex < 0 || responseIndex >= neighbourPairs.length) return
    const next = [...answers]
    next[complaintIndex] = responseIndex
    setAnswers(next)
    setSelectedComplaint(null)
  }

  const chooseResponse = (responseIndex: number) => {
    if (selectedComplaint === null) return
    assignResponse(selectedComplaint, responseIndex)
  }

  useEffect(() => {
    if (answers.every((answer, index) => answer === index)) onComplete()
  }, [answers, onComplete])

  return (
    <div className="activity-shell match-shell">
      <ActivityHeading
        number="01"
        label="Warm-up revision"
        primaryMetric={`${correct} correct`}
        secondaryMetric={`${answers.filter((answer) => answer >= 0).length} / ${neighbourPairs.length} matched`}
      />
      <p className="instruction">Match the complaints with the responses.</p>

      <div className="match-grid">
        <div className="match-column complaint-column">
          <h3>Complaints</h3>
          {neighbourPairs.map((pair, index) => (
            <button
              type="button"
              key={pair.complaint}
              className={`match-card complaint-card ${selectedComplaint === index ? 'selected' : ''} ${answers[index] === index ? 'correct' : answers[index] >= 0 ? 'incorrect' : ''}`}
              onClick={() => setSelectedComplaint(index)}
              onDragEnter={(event) => event.preventDefault()}
              onDragOverCapture={(event) => event.preventDefault()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                const responseIndex = Number(event.dataTransfer.getData('text/plain'))
                if (Number.isInteger(responseIndex)) assignResponse(index, responseIndex)
              }}
            >
              <span>Tenant</span>
              <strong>{pair.complaint}</strong>
            </button>
          ))}
        </div>

        <div className="match-column response-column">
          <h3>Responses</h3>
          {responseOrder.map((responseIndex) => (
            <button
              type="button"
              key={neighbourPairs[responseIndex].response}
              className={`match-card response-card ${answers.includes(responseIndex) ? 'used' : ''}`}
              draggable
              onDragStart={(event) => event.dataTransfer.setData('text/plain', String(responseIndex))}
              onClick={() => chooseResponse(responseIndex)}
            >
              <span>Neighbour</span>
              <strong>{neighbourPairs[responseIndex].response}</strong>
            </button>
          ))}
        </div>
      </div>
      {answers.every((answer, index) => answer === index) && (
        <div className="success-banner"><CircleCheck size={20} /> Excellent — all five responses are matched.</div>
      )}
    </div>
  )
}

function DialogueSlide({ onComplete }: { onComplete: () => void }) {
  const [activeLine, setActiveLine] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [showTranscript, setShowTranscript] = useState(false)
  const timerRef = useRef<number | null>(null)
  const playbackIdRef = useRef(0)
  const prefersReducedMotion = useReducedMotion()
  const activeSpeaker = dialogue[activeLine].speaker

  useEffect(() => () => {
    playbackIdRef.current += 1
    if (timerRef.current) window.clearTimeout(timerRef.current)
    window.speechSynthesis?.cancel()
  }, [])

  const stopDialogue = () => {
    playbackIdRef.current += 1
    window.speechSynthesis?.cancel()
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setPlaying(false)
  }

  const startPlayback = (startIndex: number, continueDialogue: boolean) => {
    window.speechSynthesis?.cancel()
    if (timerRef.current) window.clearTimeout(timerRef.current)
    const playbackId = playbackIdRef.current + 1
    playbackIdRef.current = playbackId
    setPlaying(true)
    const playLine = (index: number) => {
      if (playbackIdRef.current !== playbackId) return
      if (index >= dialogue.length) {
        setPlaying(false)
        if (continueDialogue) onComplete()
        return
      }
      setActiveLine(index)
      let advanced = false
      const advance = () => {
        if (advanced || playbackIdRef.current !== playbackId) return
        advanced = true
        if (continueDialogue) playLine(index + 1)
        else setPlaying(false)
      }

      if (typeof SpeechSynthesisUtterance === 'undefined') {
        timerRef.current = window.setTimeout(advance, Math.max(2200, dialogue[index].text.length * 52))
        return
      }

      const utterance = new SpeechSynthesisUtterance(dialogue[index].text)
      utterance.lang = 'en-US'
      utterance.rate = 0.94
      utterance.pitch = dialogue[index].speaker === 'Waiter' ? 0.94 : 1.04
      utterance.voice = speakerVoice(dialogue[index].speaker) ?? null
      utterance.onend = advance
      utterance.onerror = advance
      window.speechSynthesis.speak(utterance)
    }

    playLine(startIndex)
  }

  const playDialogue = () => {
    if (playing) {
      stopDialogue()
      return
    }
    startPlayback(activeLine, true)
  }

  return (
    <div className={`activity-shell dialogue-shell ${showTranscript ? 'transcript-visible' : 'transcript-hidden'}`}>
      <section className={`dialogue-visual ${playing ? 'is-playing' : ''}`} aria-label="Restaurant complaint role-play">
        <div className="dialogue-stage-header">
          <div className="dialogue-live-label"><span /> Listening practice</div>
          <div className="dialogue-turn-number">
            <small>TURN</small>
            <strong>{String(activeLine + 1).padStart(2, '0')}<span> / {String(dialogue.length).padStart(2, '0')}</span></strong>
          </div>
        </div>
        <div className="dialogue-stage">
          <div className="dialogue-stage-title dialogue-stage-title-centered">
            <div>
              <span className="dialogue-eyebrow">NEW LANGUAGE · RESTAURANT ROLE-PLAY</span>
              <h2>Handling a food complaint</h2>
              <p>Listen to the customer and waiter work through the problem.</p>
            </div>
          </div>
          <div className="dialogue-conversation">
            <div className={`dialogue-person customer ${activeSpeaker === 'Customer' ? 'active' : ''}`}>
              <div className="dialogue-portrait-frame">
                <img src="/assets/dialogue/customer.jpg" alt="Portrait of the restaurant customer" />
                <span className="dialogue-person-name">Customer</span>
              </div>
            </div>
            <div className="dialogue-thread" aria-live="polite" aria-label="Recent lines in the conversation">
              {dialogue.slice(Math.max(activeLine - 1, 0), activeLine + 1).map((line, visibleIndex) => {
                const lineIndex = Math.max(activeLine - 1, 0) + visibleIndex
                const isActive = lineIndex === activeLine
                return (
                  <motion.article
                    key={lineIndex}
                    className={`dialogue-bubble ${line.speaker === 'Waiter' ? 'waiter' : 'customer'} ${isActive ? 'active' : ''}`}
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : .25, ease: 'easeOut' }}
                  >
                    <div className="dialogue-bubble-header">
                      <div className="dialogue-speaker-label">
                        <img
                          src={line.speaker === 'Waiter' ? '/assets/dialogue/waiter.jpg' : '/assets/dialogue/customer.jpg'}
                          alt=""
                        />
                        <span>{line.speaker}</span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Listen to ${line.speaker}: ${line.text}`}
                        onClick={() => startPlayback(lineIndex, false)}
                      >
                        <Volume2 size={15} />
                      </button>
                    </div>
                    <p>{line.text}</p>
                  </motion.article>
                )
              })}
            </div>
            <div className={`dialogue-person waiter ${activeSpeaker === 'Waiter' ? 'active' : ''}`}>
              <div className="dialogue-portrait-frame">
                <img src="/assets/dialogue/waiter.jpg" alt="Restaurant waiter wearing a white shirt, black vest, and bow tie" />
                <span className="dialogue-person-name">Waiter</span>
              </div>
            </div>
          </div>
        </div>
        <div className="dialogue-controls">
          <button type="button" className="play-button" onClick={playDialogue} aria-label={playing ? 'Pause dialogue' : 'Play dialogue'}>
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <span className="dialogue-control-label">{playing ? 'Playing dialogue' : 'Play conversation'}</span>
          <div className="dialogue-progress">
            <div><span style={{ width: `${((activeLine + 1) / dialogue.length) * 100}%` }} /></div>
            <span>{activeLine + 1} / {dialogue.length}</span>
          </div>
          <button
            type="button"
            className="transcript-toggle"
            aria-expanded={showTranscript}
            aria-controls="dialogue-transcript"
            onClick={() => setShowTranscript((visible) => !visible)}
          >
            {showTranscript ? <X size={15} /> : <MessageSquareText size={15} />}
            <span>{showTranscript ? 'Hide dialogue' : 'Show dialogue'}</span>
          </button>
        </div>
      </section>
      {showTranscript && (
        <aside className="transcript-panel" id="dialogue-transcript" aria-label="Full dialogue transcript">
          <div className="transcript-heading">
            <div>
              <span className="transcript-kicker">RESTAURANT ROLE-PLAY</span>
              <h3>Full dialogue</h3>
            </div>
            <span className="transcript-count">{dialogue.length} lines</span>
            <button type="button" onClick={() => setShowTranscript(false)} aria-label="Hide full dialogue">
              <X size={14} />
              Close
            </button>
          </div>
          <div className="transcript-lines">
            {dialogue.map((line, index) => (
              <button
                type="button"
                key={`${line.speaker}-${index}`}
                className={`transcript-line ${index === activeLine ? 'active' : ''}`}
                aria-current={index === activeLine ? 'true' : undefined}
                aria-label={`Play line ${index + 1}, ${line.speaker}: ${line.text}`}
                onClick={() => startPlayback(index, false)}
              >
                <span className="transcript-line-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="transcript-line-copy">
                  <strong>{line.speaker}</strong>
                  <span>{line.text}</span>
                </span>
              </button>
            ))}
          </div>
        </aside>
      )}
    </div>
  )
}

function QuizSlide({
  answers,
  setAnswers,
  onComplete,
}: {
  answers: string[]
  setAnswers: (answers: string[]) => void
  onComplete: () => void
}) {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [typedAnswer, setTypedAnswer] = useState(answers[0] || '')
  const [completionMessage, setCompletionMessage] = useState('')
  const question = quizQuestions[questionIndex]
  const answerMatchesQuestion = (index: number, answer: string) =>
    answer.toLowerCase().trim() === String(quizQuestions[index].answer).toLowerCase()
  const isCorrect = (answer: string) => answerMatchesQuestion(questionIndex, answer)
  const currentAnswer = answers[questionIndex] || ''
  const answerLocked = currentAnswer.length > 0 && !isCorrect(currentAnswer)

  const submitAnswer = (answer: string) => {
    if (answerLocked) return
    const next = [...answers]
    next[questionIndex] = answer
    setAnswers(next)
  }

  const submitTyped = () => {
    if (!typedAnswer.trim()) return
    submitAnswer(typedAnswer)
  }

  const nextQuestion = () => {
    if (questionIndex < quizQuestions.length - 1) {
      setQuestionIndex((index) => index + 1)
      setTypedAnswer(answers[questionIndex + 1] || '')
      setCompletionMessage('')
    } else if (quizQuestions.every((_, index) => answerMatchesQuestion(index, answers[index] || ''))) {
      onComplete()
      setCompletionMessage('Great work — all seven answers are correct.')
    } else {
    setCompletionMessage('Some answers are incorrect or unanswered. Incorrect submitted answers are locked.')
    }
  }

  const correctCount = quizQuestions.filter((_, index) => answerMatchesQuestion(index, answers[index] || '')).length

  return (
    <div className="activity-shell quiz-shell">
      <ActivityHeading
        number="02"
        label="Comprehension"
        primaryMetric={`${correctCount} correct`}
        secondaryMetric={`${questionIndex + 1} / ${quizQuestions.length}`}
      />

      <div className="quiz-layout">
        <div className="quiz-progress-column">
          {quizQuestions.map((item, index) => (
            <button
              type="button"
              key={item.question}
              className={`${index === questionIndex ? 'active' : ''} ${answers[index] ? (answerMatchesQuestion(index, answers[index]) ? 'correct' : 'incorrect') : ''}`}
              onClick={() => {
                setQuestionIndex(index)
                setTypedAnswer(answers[index] || '')
                setCompletionMessage('')
              }}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <div className="quiz-panel">
          <span className="question-type">{question.type === 'choice' ? 'Multiple choice' : question.type === 'text' ? 'Complete the sentence' : 'True or false'}</span>
          <h3>{question.question}</h3>

          {question.type === 'choice' && (
            <div className="choice-grid">
              {'options' in question && question.options.map((option) => {
                const selected = answers[questionIndex] === option
                const answeredCorrect = selected && isCorrect(option)
                const answeredWrong = selected && !isCorrect(option)
                return (
                  <button
                    type="button"
                    key={option}
                    className={`${selected ? 'selected' : ''} ${answeredCorrect ? 'correct' : ''} ${answeredWrong ? 'incorrect' : ''}`}
                    disabled={answerLocked}
                    onClick={() => submitAnswer(option)}
                  >
                    <span>{String(option)}</span>
                    {answeredCorrect && <Check size={18} />}
                    {answeredWrong && <X size={18} />}
                  </button>
                )
              })}
            </div>
          )}

          {question.type === 'text' && (
            <div className="text-answer">
              <input
                value={typedAnswer}
                disabled={answerLocked}
                onChange={(event) => setTypedAnswer(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && submitTyped()}
                placeholder="Type the missing word"
                aria-label="Answer"
              />
              <button type="button" onClick={submitTyped} disabled={answerLocked || !typedAnswer.trim()}>Check answer</button>
              {answers[questionIndex] && (
                <div className={`answer-feedback ${isCorrect(answers[questionIndex]) ? 'correct' : 'incorrect'}`}>
                  {isCorrect(answers[questionIndex]) ? 'Correct!' : `Incorrect — this answer is locked. The correct answer is “${question.answer}”.`}
                </div>
              )}
            </div>
          )}

          {question.type === 'boolean' && (
            <div className="boolean-grid">
              {['True', 'False'].map((option) => (
                <button
                  type="button"
                  key={option}
                  className={`${answers[questionIndex] === option ? 'selected' : ''} ${answers[questionIndex] === option && isCorrect(option) ? 'correct' : ''} ${answers[questionIndex] === option && !isCorrect(option) ? 'incorrect' : ''}`}
                  disabled={answerLocked}
                  onClick={() => submitAnswer(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {question.type !== 'text' && answerLocked && (
            <div className="answer-feedback incorrect" role="status">Incorrect — this answer is locked.</div>
          )}
          {completionMessage && <p className="quiz-completion-message" role="status">{completionMessage}</p>}
          <div className="quiz-footer">
            <button type="button" className="secondary-button" onClick={() => {
              if (answerLocked) return
              const next = [...answers]
              next[questionIndex] = ''
              setAnswers(next)
              setTypedAnswer('')
            }} disabled={!currentAnswer || answerLocked}>
              Clear
            </button>
            <button type="button" className="primary-button compact" onClick={nextQuestion} disabled={!answers[questionIndex]}>
              {questionIndex === quizQuestions.length - 1 ? 'Finish quiz' : 'Next question'}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function VocabularySlide({
  known,
  setKnown,
  onComplete,
}: {
  known: string[]
  setKnown: (known: string[]) => void
  onComplete: () => void
}) {
  const [index, setIndex] = useState(0)
  const item = vocabulary[index]

  useEffect(() => {
    if (known.length === vocabulary.length) onComplete()
  }, [known, onComplete])

  const goToNextWord = () => {
    if (!known.includes(item.word)) setKnown([...known, item.word])
    setIndex((index + 1) % vocabulary.length)
  }

  return (
    <div className="activity-shell vocabulary-shell">
      <ActivityHeading
        number="03"
        label="Essential vocabulary"
        secondaryMetric={`${known.length} / ${vocabulary.length} reviewed`}
      />

      <div className="vocabulary-layout">
        <div className="vocabulary-progress">
          {vocabulary.map((entry, entryIndex) => (
            <button
              type="button"
              key={entry.word}
              className={`${entryIndex === index ? 'active' : ''} ${known.includes(entry.word) ? 'known' : ''}`}
              onClick={() => setIndex(entryIndex)}
              aria-label={`Review ${entry.word}`}
            >
              {known.includes(entry.word) ? <Check size={14} /> : entryIndex + 1}
            </button>
          ))}
        </div>

        <article className="vocabulary-card">
          <VocabularyArtwork image={item.image} alt={item.imageAlt} />
          <div className="vocabulary-copy">
            <span className="vocabulary-word-count">WORD {String(index + 1).padStart(2, '0')} / {String(vocabulary.length).padStart(2, '0')}</span>
            <div className="vocabulary-word-row">
              <h3>{item.word}</h3>
              <button type="button" className="listen-button" onClick={() => speak(item.word)} aria-label={`Hear the pronunciation of ${item.word}`} title={`Hear the pronunciation of ${item.word}`}>
                <Volume2 size={18} />
                Hear pronunciation
              </button>
            </div>
            <div className="vocabulary-meaning">
              <span>MEANING</span>
              <p>{item.meaning}</p>
            </div>
          </div>
        </article>

        <div className="vocabulary-actions">
          <button type="button" className="secondary-button" onClick={() => setIndex((index - 1 + vocabulary.length) % vocabulary.length)} disabled={index === 0}>
            <ArrowLeft size={17} /> Previous
          </button>
          <button type="button" className="primary-button compact" onClick={goToNextWord}>
            Next <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}

function LanguageSlide({ onComplete }: { onComplete: () => void }) {
  const [activeGroup, setActiveGroup] = useState(0)
  return (
    <div className="activity-shell language-shell">
      <div className="language-tabs" role="tablist" aria-label="Apology categories">
        {languageGroups.map((group, index) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === index}
            key={group.title}
            className={activeGroup === index ? 'active' : ''}
            onClick={() => {
              setActiveGroup(index)
              if (index === languageGroups.length - 1) onComplete()
            }}
          >
            <span>{index + 1}</span>
            {group.title}
          </button>
        ))}
      </div>

      {languageGroups.map((group, groupIndex) => groupIndex === activeGroup && (
        <div className={`language-panel ${group.color}`} key={group.title}>
          <div className="language-panel-heading">
            <div>
              <span>{group.tone}</span>
              <h3>{group.title}</h3>
            </div>
            <button type="button" onClick={() => speak(group.phrases.join('. '))}>
              <Volume2 size={18} /> Hear all
            </button>
          </div>
          <div className="phrase-grid">
            {group.phrases.map((phrase) => (
              <button type="button" key={phrase} onClick={() => speak(phrase)}>
                <span>“{phrase}”</span>
                <Volume2 size={18} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function shuffleWords(sentence: string) {
  const words = sentence.replace(/[’]/g, "'").replace(/[.]/g, '').split(' ')
  let seed = Array.from(sentence).reduce((total, character) => total + character.charCodeAt(0), 0)
  for (let index = words.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const swapIndex = seed % (index + 1)
    ;[words[index], words[swapIndex]] = [words[swapIndex], words[index]]
  }
  return words
}

function unusedWords(allWords: string[], usedWords: string[]) {
  const remaining = [...allWords]
  usedWords.forEach((word) => {
    const index = remaining.indexOf(word)
    if (index >= 0) remaining.splice(index, 1)
  })
  return remaining
}

function SentenceSlide({
  answers,
  setAnswers,
  onComplete,
}: {
  answers: string[][]
  setAnswers: (answers: string[][]) => void
  onComplete: () => void
}) {
  const [sentenceIndex, setSentenceIndex] = useState(0)
  const sentence = complaintSentences[sentenceIndex]
  const initialWords = useMemo(() => shuffleWords(sentence), [sentence])
  const [available, setAvailable] = useState(() => unusedWords(shuffleWords(complaintSentences[0]), answers[0] || []))
  const [built, setBuilt] = useState<string[]>(answers[sentenceIndex] || [])
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'incorrect'>('idle')

  const addWord = (word: string, wordIndex: number) => {
    setAvailable((current) => {
      const matchingIndex = current.indexOf(word)
      return matchingIndex >= 0
        ? current.filter((_, index) => index !== matchingIndex)
        : current.filter((_, index) => index !== wordIndex)
    })
    const nextBuilt = [...built, word]
    setBuilt(nextBuilt)
    const nextAnswers = [...answers]
    nextAnswers[sentenceIndex] = nextBuilt
    setAnswers(nextAnswers)
    setFeedback('idle')
  }

  const removeWord = (word: string, wordIndex: number) => {
    const nextBuilt = built.filter((_, index) => index !== wordIndex)
    setBuilt(nextBuilt)
    setAvailable((current) => [...current, word])
    const nextAnswers = [...answers]
    nextAnswers[sentenceIndex] = nextBuilt
    setAnswers(nextAnswers)
    setFeedback('idle')
  }

  const checkAnswer = () => {
    const normalize = (value: string) => value.replace(/[’]/g, "'").replace(/[.!?]/g, '').trim().toLowerCase()
    const normalizedBuilt = normalize(built.join(' '))
    const normalizedSentence = normalize(sentence)
    if (normalizedBuilt === normalizedSentence) {
      setFeedback('correct')
      const next = [...answers]
      next[sentenceIndex] = built
      setAnswers(next)
      const allComplete = complaintSentences.every((target, index) => {
        const answer = index === sentenceIndex ? built : next[index] || []
        return normalize(answer.join(' ')) === normalize(target)
      })
      if (allComplete) onComplete()
    } else {
      setFeedback('incorrect')
    }
  }

  const nextSentence = () => {
    const nextIndex = (sentenceIndex + 1) % complaintSentences.length
    const nextWords = shuffleWords(complaintSentences[nextIndex])
    const nextBuilt = answers[nextIndex] || []
    setSentenceIndex(nextIndex)
    setAvailable(unusedWords(nextWords, nextBuilt))
    setBuilt(nextBuilt)
    setFeedback('idle')
  }

  const resetSentence = () => {
    setAvailable(initialWords)
    setBuilt([])
    const nextAnswers = [...answers]
    nextAnswers[sentenceIndex] = []
    setAnswers(nextAnswers)
    setFeedback('idle')
  }

  return (
    <div className="activity-shell sentence-shell">
      <ActivityHeading
        number="04"
        label="Sentence builder"
        secondaryMetric={`${sentenceIndex + 1} / ${complaintSentences.length}`}
      />

      <p className="instruction">Drag and drop words to rearrange each sentence into its correct order.</p>
      <div className="sentence-layout">
        <div className="sentence-workspace">
          <div
            className={`sentence-dropzone ${feedback}`}
            onDragEnter={(event) => event.preventDefault()}
            onDragOverCapture={(event) => event.preventDefault()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const word = event.dataTransfer.getData('text/plain')
              if (word) {
                const wordIndex = available.indexOf(word)
                if (wordIndex >= 0) addWord(word, wordIndex)
              }
            }}
          >
            {built.length === 0 ? (
              <span className="drop-placeholder">Tap words below to build the sentence</span>
            ) : (
              built.map((word, index) => (
                <button
                  type="button"
                  key={`${word}-${index}`}
                  draggable
                  onDragStart={(event) => event.dataTransfer.setData('text/plain', word)}
                  onClick={() => removeWord(word, index)}
                >
                  {word}
                </button>
              ))
            )}
          </div>

          <div className="word-bank">
            {available.map((word, index) => (
              <button
                type="button"
                key={`${word}-${index}`}
                draggable
                onDragStart={(event) => event.dataTransfer.setData('text/plain', word)}
                onClick={() => addWord(word, index)}
              >
                {word}
              </button>
            ))}
          </div>

          {feedback === 'correct' && <div className="inline-feedback correct"><Check size={18} /> Perfect — “{sentence}”</div>}
          {feedback === 'incorrect' && <div className="inline-feedback incorrect"><X size={18} /> Not quite. Check the order and try again.</div>}

          <div className="sentence-actions">
            <button type="button" className="secondary-button" onClick={resetSentence}><RotateCcw size={16} /> Reset</button>
            <button type="button" className="primary-button compact" onClick={checkAnswer} disabled={available.length > 0}>
              Check sentence <Check size={17} />
            </button>
          </div>
        </div>

        <aside className="sentence-sidebar">
          <span>Practice {sentenceIndex + 1}</span>
          <h3>Restaurant complaint</h3>
          <p>Seven sentences</p>
          {feedback === 'correct' && (
            <button type="button" className="next-sentence" onClick={nextSentence}>
              Next sentence <ArrowRight size={17} />
            </button>
          )}
        </aside>
      </div>
    </div>
  )
}

export default App
