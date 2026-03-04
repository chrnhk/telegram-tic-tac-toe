import { useEffect, useState } from "react"

export default function App() {
  const [roomId, setRoomId] = useState("")
  const [inputRoom, setInputRoom] = useState("")
  const [board, setBoard] = useState(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState(null)
  const [status, setStatus] = useState("menu")

  useEffect(() => {
    const tg = window.Telegram?.WebApp
    if (tg) {
      tg.expand()
    }
  }, [])

  async function createRoom() {
    const res = await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create" })
    })

    const data = await res.json()
    setRoomId(data.roomId)
    setStatus("waiting")
  }

  async function joinRoom() {
    const res = await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "join", roomId: inputRoom })
    })

    if (res.ok) {
      setRoomId(inputRoom)
      setStatus("playing")
    }
  }

  async function fetchState(id) {
    const res = await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "state", roomId: id })
    })

    if (!res.ok) return

    const data = await res.json()
    if (!data) return

    setBoard(data.board)
    setCurrentPlayer(data.currentPlayer)
    setStatus(data.status)
  }

  async function makeMove(index) {
    if (!roomId) return

    await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "move",
        roomId,
        move: index
      })
    })
  }

  useEffect(() => {
    if (!roomId) return

    const interval = setInterval(() => {
      fetchState(roomId)
    }, 1000)

    return () => clearInterval(interval)
  }, [roomId])

  function renderMenu() {
    return (
      <div style={{ padding: 20 }}>
        <button onClick={createRoom}>Create Room</button>
        <div style={{ marginTop: 20 }}>
          <input
            placeholder="Enter Room ID"
            value={inputRoom}
            onChange={(e) => setInputRoom(e.target.value)}
          />
          <button onClick={joinRoom}>Join</button>
        </div>
      </div>
    )
  }

  function renderGame() {
    return (
      <div style={{ padding: 20 }}>
        <div>Room: {roomId}</div>
        <div>Status: {status}</div>
        <div>Current: {currentPlayer}</div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 80px)",
            gap: "5px",
            marginTop: 20
          }}
        >
          {board.map((cell, i) => (
            <div
              key={i}
              onClick={() => makeMove(i)}
              style={{
                width: "80px",
                height: "80px",
                background: "#eee",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                cursor: "pointer"
              }}
            >
              {cell}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      {status === "menu" && renderMenu()}
      {status !== "menu" && renderGame()}
    </div>
  )
}