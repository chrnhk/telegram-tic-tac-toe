let rooms = {}

function checkWinner(board) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ]

  for (let [a,b,c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }

  return null
}

export default function handler(req, res) {
  const { action, roomId, move } = req.body || {}

  if (action === "create") {
    const id = Math.random().toString(36).substring(2,8)

    rooms[id] = {
      board: Array(9).fill(null),
      currentPlayer: "X",
      status: "playing"
    }

    return res.json({ roomId: id })
  }

  if (action === "join") {
    if (!rooms[roomId]) {
      return res.status(404).end()
    }
    return res.json(rooms[roomId])
  }

  if (action === "move") {
    const room = rooms[roomId]
    if (!room) return res.status(404).end()

    if (!room.board[move] && room.status === "playing") {
      room.board[move] = room.currentPlayer

      const winner = checkWinner(room.board)
      if (winner) {
        room.status = `Winner: ${winner}`
      } else {
        room.currentPlayer =
          room.currentPlayer === "X" ? "O" : "X"
      }
    }

    return res.json(room)
  }

  if (action === "state") {
    return res.json(rooms[roomId])
  }

  res.status(400).end()
}