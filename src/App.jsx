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

const renderMenu = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-sm">
        <h1 className="text-2xl font-semibold mb-4 text-center">
          Mini App
        </h1>

        <button
          onClick={() => setScreen("game")}
          className="w-full bg-black text-white py-3 rounded-xl hover:opacity-80 transition"
        >
          Start Game
        </button>
      </div>
    </div>
  );
};

useEffect(() => {
  const tg = window.Telegram?.WebApp
  if (tg) {
    tg.expand()
    document.body.style.background = tg.themeParams.bg_color
  }
}, [])

  const renderGame = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-sm">
        <h1 className="text-xl font-semibold mb-4 text-center">
          Game Screen
        </h1>

        <button
          onClick={() => setScreen("menu")}
          className="w-full border border-black py-3 rounded-xl"
        >
          Back
        </button>
      </div>
    </div>
  );
};

  return (
    <div>
      {status === "menu" && renderMenu()}
      {status !== "menu" && renderGame()}
    </div>
  )
}