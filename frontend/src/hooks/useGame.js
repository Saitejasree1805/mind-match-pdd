import { useState, useEffect, useRef, useCallback } from 'react'

const CARD_EMOJIS = ['🧠','⚡','👁️','👑','🔮','🌀','🧪','💎','🔑','❤️','🌟','🍀','🍎','🧩','🎨','🚀','🌈','🛸']

const DIFFICULTY_CONFIG = {
  easy:   { pairs: 4,  cols: 4, scoreBase: 800  },
  medium: { pairs: 8,  cols: 6, scoreBase: 1200 },
  hard:   { pairs: 12, cols: 8, scoreBase: 2000 }
}

function generateBoard(difficulty) {
  const { pairs } = DIFFICULTY_CONFIG[difficulty]
  const selected = CARD_EMOJIS.slice(0, pairs)
  const deck = [...selected, ...selected]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck.map((value, index) => ({ id: index, value, isFlipped: false, isMatched: false }))
}

export const useGame = (difficulty = 'medium') => {
  const [cards, setCards] = useState([])
  const [moves, setMoves] = useState(0)
  const [matchesFound, setMatchesFound] = useState(0)
  const [time, setTime] = useState(0)
  const [score, setScore] = useState(0)
  const [gameStatus, setGameStatus] = useState('idle') // idle | playing | paused | complete
  const [flipLog, setFlipLog] = useState([])

  const flippedRef = useRef([])    // indices of currently flipped (unmatched) cards
  const lockRef = useRef(false)    // prevent clicks during pair evaluation
  const timerRef = useRef(null)
  const startTimeRef = useRef(null)
  const cardsRef = useRef([])
  const movesRef = useRef(0)
  const matchesRef = useRef(0)

  const { pairs, scoreBase } = DIFFICULTY_CONFIG[difficulty]

  const startGame = useCallback(() => {
    const initialBoard = generateBoard(difficulty)
    cardsRef.current = initialBoard
    movesRef.current = 0
    matchesRef.current = 0
    setCards(initialBoard)
    setMoves(0)
    setMatchesFound(0)
    setTime(0)
    setScore(0)
    setFlipLog([])
    flippedRef.current = []
    lockRef.current = false
    setGameStatus('playing')
    startTimeRef.current = Date.now()

    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTime(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
  }, [difficulty])

  const pauseGame = useCallback(() => {
    setGameStatus(s => {
      if (s === 'playing') { clearInterval(timerRef.current); return 'paused' }
      if (s === 'paused') {
        startTimeRef.current = Date.now() - time * 1000
        timerRef.current = setInterval(() => setTime(Math.floor((Date.now() - startTimeRef.current) / 1000)), 1000)
        return 'playing'
      }
      return s
    })
  }, [time])

  const flipCard = useCallback((index) => {
    if (lockRef.current || gameStatus !== 'playing') return
    const card = cardsRef.current[index]
    if (!card || card.isFlipped || card.isMatched) return

    // Log the flip for AI analysis
    const logEntry = { cardIndex: index, cardValue: card.value, timestamp: Date.now() }
    setFlipLog(prev => [...prev, logEntry])

    const updatedBoard = cardsRef.current.map((c, idx) =>
      idx === index ? { ...c, isFlipped: true } : c
    )
    cardsRef.current = updatedBoard
    setCards(updatedBoard)

    flippedRef.current = [...flippedRef.current, index]

    if (flippedRef.current.length === 2) {
      lockRef.current = true
      const [i1, i2] = flippedRef.current
      flippedRef.current = []

      const nextMoves = movesRef.current + 1
      movesRef.current = nextMoves
      setMoves(nextMoves)

      setTimeout(() => {
        const currentBoard = cardsRef.current
        if (!currentBoard[i1] || !currentBoard[i2]) {
          lockRef.current = false
          return
        }

        if (currentBoard[i1].value === currentBoard[i2].value) {
          const matchedBoard = currentBoard.map((c, idx) =>
            idx === i1 || idx === i2 ? { ...c, isMatched: true } : c
          )
          cardsRef.current = matchedBoard
          setCards(matchedBoard)

          const newMatches = matchesRef.current + 1
          matchesRef.current = newMatches
          setMatchesFound(newMatches)

          if (newMatches === pairs) {
            clearInterval(timerRef.current)
            const finalTime = Math.floor((Date.now() - startTimeRef.current) / 1000)
            const timeBonusRaw = Math.max(0, scoreBase - finalTime * 8)
            const movePenalty = Math.max(0, (nextMoves - pairs) * 15)
            const finalScore = Math.max(100, timeBonusRaw - movePenalty + (pairs * 50))
            setTime(finalTime)
            setScore(finalScore)
            setGameStatus('complete')
          }
        } else {
          const resetBoard = currentBoard.map((c, idx) =>
            idx === i1 || idx === i2 ? { ...c, isFlipped: false } : c
          )
          cardsRef.current = resetBoard
          setCards(resetBoard)
        }
        lockRef.current = false
      }, 900)
    }
  }, [gameStatus, pairs, scoreBase])

  const resetGame = useCallback(() => {
    clearInterval(timerRef.current)
    cardsRef.current = []
    movesRef.current = 0
    matchesRef.current = 0
    setGameStatus('idle')
    setCards([])
    setMoves(0)
    setMatchesFound(0)
    setTime(0)
    setScore(0)
    setFlipLog([])
    flippedRef.current = []
    lockRef.current = false
  }, [])

  useEffect(() => () => clearInterval(timerRef.current), [])

  return {
    cards, moves, matchesFound, time, score, gameStatus,
    flipLog, pairs,
    startGame, pauseGame, flipCard, resetGame,
    config: DIFFICULTY_CONFIG[difficulty]
  }
}
