import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { SOCKET_URL } from '../config'

const SocketContext = createContext(null)

export const SocketProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      return
    }

    if (!socketRef.current) {
      const s = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        autoConnect: true
      })
      s.on('connect', () => setConnected(true))
      s.on('disconnect', () => setConnected(false))
      socketRef.current = s
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setConnected(false)
      }
    }
  }, [isAuthenticated])

  const getSocket = useCallback(() => socketRef.current, [])

  return (
    <SocketContext.Provider value={{ connected, getSocket }}>
      {children}
    </SocketContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => useContext(SocketContext)
