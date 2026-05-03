const PlayerDisplay = ({ playerID, ctx, G, playerNames }) => {
  const players = Object.keys(G.scores)

  return (
    <div className="player-board">
      {players.map((pid) => {
        const isCurrent = ctx.currentPlayer === pid
        const isYou = pid === playerID
        return (
          <div
            key={`player-${pid}`}
            className={`player-chip ${isCurrent ? 'current' : ''} ${isYou ? 'you' : ''}`}
          >
            <div className="player-name">
              {isCurrent && <span className="turn-dot" />}
              {playerNames[pid]}
              {isYou && <span className="you-badge">you</span>}
            </div>
            <div className="player-coins">
              <span className="coin-icon">🪙</span>
              {G.scores[pid]}
            </div>
          </div>
        )
      })}
      <div className="player-chip courthouse">
        <div className="player-name">Courthouse</div>
        <div className="player-coins">
          <span className="coin-icon">🏛️</span>
          {G.coinsOnCourt}
        </div>
      </div>
    </div>
  )
}

export default PlayerDisplay
