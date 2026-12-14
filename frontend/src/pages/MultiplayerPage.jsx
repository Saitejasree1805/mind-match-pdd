import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'

const MultiplayerPage = () => {
  const { user, addToast } = useAuth()
  const { connected, getSocket } = useSocket()
  const navigate = useNavigate()
  const [tab, setTab] = useState('create') // create | join | quick
  const [joinCode, setJoinCode] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [waiting, setWaiting] = useState(false)
  const [createdRoom, setCreatedRoom] = useState(null)

  const createdRoomRef = useRef(null)
  const navigatingToArenaRef = useRef(false)

  useEffect(() => {
    const s = getSocket()
    if (!s) return

    const onRoomCreated = (room) => {
      createdRoomRef.current = room
      setCreatedRoom(room)
      setWaiting(true)
      addToast(`Room ${room.code} created! Waiting for opponent…`, 'info')
    }

    const onRoomReady = (room) => {
      navigatingToArenaRef.current = true
      sessionStorage.setItem('mp_room', JSON.stringify(room))
      addToast('Opponent joined! Starting…', 'success')
      navigate('/multiplayer/arena', { state: { room } })
    }

    const onJoinError = (msg) => {
      addToast(msg, 'error')
      setWaiting(false)
    }

    s.on('room_created', onRoomCreated)
    s.on('room_ready', onRoomReady)
    s.on('join_error', onJoinError)

    return () => {
      s.off('room_created', onRoomCreated)
      s.off('room_ready', onRoomReady)
      s.off('join_error', onJoinError)
      if (createdRoomRef.current && !navigatingToArenaRef.current) {
        s.emit('leave_room', { roomCode: createdRoomRef.current.code })
      }
    }
  }, [connected, getSocket, addToast, navigate])

  const handleCreateRoom = () => {
    const s = getSocket()
    if (!s || !s.connected) {
      addToast('Connecting to multiplayer server…', 'warning')
      return
    }
    s.emit('create_room', { username: user.username, difficulty })
  }

  const handleJoinRoom = () => {
    const s = getSocket()
    if (!s || !s.connected || !joinCode.trim()) return
    s.emit('join_room', { username: user.username, roomCode: joinCode.trim().toUpperCase() })
  }

  const handleQuickMatch = () => {
    const s = getSocket()
    if (!s || !s.connected) {
      addToast('Connecting to multiplayer server…', 'warning')
      return
    }
    setWaiting(true)
    addToast('Finding a match…', 'info')
    s.emit('quick_match', { username: user.username })
  }

  const handleCopyCode = () => {
    if (createdRoom?.code) {
      navigator.clipboard?.writeText(createdRoom.code)
      addToast('Room code copied! 📋', 'success')
    }
  }

  return (
    <div className="page-content">
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div className="page-header text-center">
          <h1 className="page-title">⚔️ Multiplayer</h1>
          <p className="page-subtitle">Challenge a friend or find a random opponent</p>
        </div>

        <div className="tabs" style={{ marginBottom: 'var(--space-6)' }}>
          <button id="tab-create" className={`tab-btn ${tab === 'create' ? 'active' : ''}`} onClick={() => setTab('create')}>Create Room</button>
          <button id="tab-join" className={`tab-btn ${tab === 'join' ? 'active' : ''}`} onClick={() => setTab('join')}>Join Room</button>
          <button id="tab-quick" className={`tab-btn ${tab === 'quick' ? 'active' : ''}`} onClick={() => setTab('quick')}>Quick Match</button>
        </div>

        <div className="glass" style={{ padding: 'var(--space-8)', borderRadius: 'var(--radius-xl)' }}>
          {/* Create Tab */}
          {tab === 'create' && !waiting && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <div>
                <div className="section-title">Difficulty</div>
                <div className="difficulty-selector">
                  {['easy', 'medium', 'hard'].map(d => (
                    <button key={d} id={`mp-diff-${d}`} className={`difficulty-btn ${difficulty === d ? 'active' : ''}`} onClick={() => setDifficulty(d)}>
                      {d === 'easy' ? '🟢' : d === 'medium' ? '🟡' : '🔴'} {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <button id="btn-create-room" className="btn btn-primary btn-lg" onClick={handleCreateRoom} disabled={!connected}>
                {connected ? '🏠 Create Room' : '⏳ Connecting…'}
              </button>
            </div>
          )}

          {/* Waiting for opponent */}
          {tab === 'create' && waiting && createdRoom && (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <div>
                <div style={{ color: 'var(--text-secondary)', marginBottom: 8, fontSize: 'var(--fs-sm)' }}>Your Room Code</div>
                <div className="room-code-display">{createdRoom.code}</div>
              </div>
              <button className="btn btn-secondary" onClick={handleCopyCode}>📋 Copy Code</button>
              <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)' }}>
                Waiting for an opponent to join…
              </div>
              <div className="waiting-dots" style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <span /><span /><span />
              </div>
            </div>
          )}

          {/* Join Tab */}
          {tab === 'join' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="room-code-input">Room Code</label>
                <input
                  id="room-code-input"
                  className="form-input"
                  placeholder="Enter code e.g. MM-4829"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  style={{ fontSize: 'var(--fs-xl)', letterSpacing: '0.1em', textAlign: 'center', fontWeight: 700 }}
                />
              </div>
              <button
                id="btn-join-room"
                className="btn btn-primary btn-lg"
                onClick={handleJoinRoom}
                disabled={!connected || !joinCode.trim()}
              >
                {connected ? '🚪 Join Room' : '⏳ Connecting…'}
              </button>
            </div>
          )}

          {/* Quick Match Tab */}
          {tab === 'quick' && (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', alignItems: 'center' }}>
              <div style={{ fontSize: '4rem' }}>⚡</div>
              <div>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: 8 }}>Quick Match</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)' }}>
                  We'll find you a random opponent instantly. If no one is available, we'll create a room and wait.
                </p>
              </div>
              {waiting ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--fs-sm)' }}>Searching for opponents…</div>
                  <div className="waiting-dots" style={{ display: 'flex', gap: 8 }}>
                    <span /><span /><span />
                  </div>
                </div>
              ) : (
                <button id="btn-quick-match" className="btn btn-gold btn-lg" onClick={handleQuickMatch} disabled={!connected}>
                  {connected ? '⚡ Find Match' : '⏳ Connecting…'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 'var(--space-6)' }}>
          {[
            { icon: '🎮', title: 'Turn-Based', desc: 'Players alternate turns. Successful matches let you keep your turn.' },
            { icon: '⚡', title: 'Real-Time', desc: 'All moves sync instantly via WebSocket — no lag, no cheating.' },
          ].map((f, i) => (
            <div key={i} className="stat-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-secondary)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MultiplayerPage
