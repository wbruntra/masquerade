import React, { useState, useEffect, useCallback } from 'react'
import _ from 'lodash'

import { settings } from './config'
import {
  getValidBishopTargets,
  swapRequired,
  getPlayersToReveal,
  roleNeedsTarget,
  getActionString,
} from './utils'
import PlayerDisplay from './PlayerDisplay'
import Guide from './Guide'

const Board = (props) => {
  const { playerID, ctx, G, moves, playerNames } = props
  const [waitToForce, setWaitToForce] = useState(false)
  const [displayGuide, setDisplayGuide] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)

  const resolveRole = useCallback(() => {
    if (['king', 'queen', 'cheat', 'judge', 'widow', 'thief'].includes(G.chosenRole)) {
      return moves.finishRolePhase()
    }
    if (['bishop', 'witch'].includes(G.chosenRole)) {
      if (G.roleTarget !== null) {
        return moves.finishRolePhase()
      }
      console.log('No target chosen')
    }
  }, [G.chosenRole, G.roleTarget, moves])

  const onChooseAction = useCallback((action) => {
    let actionLog = ''
    if (action === 'look') {
      actionLog = `${playerNames[ctx.currentPlayer]} looked at their card`
    }
    moves.chooseAction(action, actionLog)
  }, [moves, playerNames, ctx.currentPlayer])

  const onChooseSwap = useCallback((target) => {
    moves.chooseSwapTarget(target)
  }, [moves])

  const onChooseRoleTarget = useCallback((target) => {
    moves.chooseTarget(target)
  }, [moves])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (ctx.gameover) return
      const key = e.key.toLowerCase()

      if (key === '?' || key === 'h') {
        setShowShortcuts((s) => !s)
        e.preventDefault()
        return
      }

      if (
        ctx.currentPlayer !== playerID &&
        G.chosenRole !== null &&
        ctx.activePlayers &&
        Object.keys(ctx.activePlayers).includes(playerID)
      ) {
        if (key === 'c') {
          moves.respond('challenge')
          e.preventDefault()
          return
        }
        if (key === 'a') {
          moves.respond('allow')
          e.preventDefault()
          return
        }
      }

      if (ctx.phase === 'resolveRole' && ctx.currentPlayer === playerID) {
        if (key === 'enter' || key === ' ') {
          resolveRole()
          e.preventDefault()
        }
        return
      }

      if (ctx.currentPlayer !== playerID) return

      if (G.chosenAction === null) {
        const options = swapRequired(G, ctx) ? ['swap'] : ['roleplay', 'swap', 'look']
        const num = parseInt(key, 10)
        if (!isNaN(num) && num >= 1 && num <= options.length) {
          onChooseAction(options[num - 1])
          e.preventDefault()
          return
        }
        if (key === 's' && options.includes('swap')) {
          onChooseAction('swap')
          e.preventDefault()
          return
        }
        if (key === 'r' && options.includes('roleplay')) {
          onChooseAction('roleplay')
          e.preventDefault()
          return
        }
        if (key === 'l' && options.includes('look')) {
          onChooseAction('look')
          e.preventDefault()
          return
        }
        return
      }

      if (G.chosenAction === 'look') {
        if (key === 'enter' || key === ' ') {
          moves.endTurn()
          e.preventDefault()
        }
        return
      }

      if (G.chosenAction === 'roleplay') {
        if (G.chosenRole) {
          if (key === 'enter' || key === ' ') {
            moves.forceResolve()
            e.preventDefault()
          }
        } else {
          const roles = G.roleList
          const num = parseInt(key, 10)
          if (!isNaN(num) && num >= 1 && num <= roles.length) {
            moves.declareRole(roles[num - 1])
            setWaitToForce(true)
            window.setTimeout(() => setWaitToForce(false), settings.secondsBeforeForceAllowed * 1000)
            e.preventDefault()
          }
        }
        return
      }

      if (G.chosenAction === 'swap') {
        if (G.swapTarget === null) {
          const targets = Object.keys(G.roles).filter((k) => k !== playerID)
          const num = parseInt(key, 10)
          if (!isNaN(num) && num >= 1 && num <= targets.length) {
            onChooseSwap(targets[num - 1])
            e.preventDefault()
          }
        } else {
          if (key === 'y') {
            moves.performSwap(true)
            e.preventDefault()
          }
          if (key === 'n') {
            moves.performSwap(false)
            e.preventDefault()
          }
        }
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [ctx, G, moves, playerID, resolveRole, onChooseAction, onChooseSwap])

  if (displayGuide) {
    return <Guide handleClose={() => setDisplayGuide(false)} />
  }

  const RevealedPlayersDisplay = (props) => {
    const { G } = props
    const revealed = getPlayersToReveal(G)
    return (
      <div className="revealed-cards mb-3">
        {_.map(revealed, (key) => {
          const role = G.roles[key]
          return (
            <div key={`revealed-${key}`} className="revealed-card">
              <img
                src={`/${role}_action.jpg`}
                alt={role}
                className="revealed-card__image"
                onError={(e) => { e.target.style.display = 'none' }}
              />
              <div className="revealed-card__role">{role}</div>
              <div className="revealed-card__name">{playerNames[key]}</div>
            </div>
          )
        })}
      </div>
    )
  }

  const DisplayTargets = ({ targets, onChooseTarget }) => {
    return (
      <div className="row">
        {targets.map((t) => {
          const isTarget = G.roleTarget === t
          return (
            <div className="col-4 col-md-2" key={t}>
              <button
                className={`btn btn-outline-dark ${isTarget ? 'active' : ''}`}
                onClick={() => onChooseTarget(t)}
              >
                {isTarget && '*'}
                {playerNames[t]} - {G.scores[t]}
                {isTarget && '*'}
              </button>
            </div>
          )
        })}
      </div>
    )
  }

  const ChallengeDisplay = (props) => {
    const { ctx, G, moves, playerID } = props
    const [timeLeft, setTimeLeft] = useState(() => {
      if (!G.challengeDeadline) return 0
      return Math.max(0, Math.ceil((G.challengeDeadline - Date.now()) / 1000))
    })

    useEffect(() => {
      if (!G.challengeDeadline) return
      if (!Object.keys(ctx.activePlayers || {}).includes(playerID)) return

      const interval = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((G.challengeDeadline - Date.now()) / 1000))
        setTimeLeft(remaining)
        if (remaining <= 0) {
          clearInterval(interval)
          moves.respond('allow')
        }
      }, 200)

      return () => clearInterval(interval)
    }, [G.challengeDeadline, ctx.activePlayers, playerID, moves])

    const isActive = Object.keys(ctx.activePlayers || {}).includes(playerID)

    return (
      <>
        <div className="row">
          <h2>
            {playerNames[ctx.currentPlayer]} says: "I am the {G.chosenRole}!"
          </h2>
          <p className="text-muted">
            Do you also claim to be the {G.chosenRole}?
          </p>
        </div>
        {isActive && (
          <div className="row">
            <div className="col">
              <div className="progress mb-3" style={{ height: '1.5rem' }}>
                <div
                  className={`progress-bar ${timeLeft <= 2 ? 'bg-danger' : 'bg-warning'}`}
                  role="progressbar"
                  style={{ width: `${(timeLeft / settings.challengeSeconds) * 100}%` }}
                >
                  {timeLeft}s
                </div>
              </div>
            </div>
          </div>
        )}
        {isActive ? (
          <div className="d-flex flex-column flex-sm-row gap-2">
            <button
              className="btn btn-outline-dark"
              onClick={() => moves.respond('challenge')}
            >
              I am the {G.chosenRole}! <kbd>C</kbd>
            </button>
            <button
              className="btn btn-outline-dark"
              onClick={() => moves.respond('allow')}
            >
              Pass <kbd>A</kbd>
            </button>
          </div>
        ) : (
          <div className="row">
            <p className="text-muted">You have responded — waiting for others</p>
          </div>
        )}
      </>
    )
  }

  const SwapDisplay = (props) => {
    return (
      <>
        <div className="row mb-3">
          <div className="col-auto">
            <img src="/swap_action.jpg" alt="Swap action" className="action-image" />
          </div>
        </div>
        {G.swapTarget === null ? (
          <>
            <div className="row">
              <div className="col">
                <h4>Swap with:</h4>
              </div>
            </div>
            <div className="row">
              {Object.keys(G.roles)
                .filter((k) => k !== playerID)
                .map((key, i) => {
                  return (
                    <div key={`swap-${key}`} className="col-4 col-md-2 pb-4">
                      <button
                        className="btn btn-outline-dark"
                        onClick={() => onChooseSwap(key)}
                      >
                        {playerNames[key]} <kbd>{i + 1}</kbd>
                      </button>
                    </div>
                  )
                })}
            </div>
          </>
        ) : (
          <>
            <div className="row pb-3">
              <div className="col">
                <h4>Swap cards with {playerNames[G.swapTarget]}?</h4>
              </div>
            </div>
            <div className="d-flex flex-column flex-sm-row gap-2">
              <button className="btn btn-outline-dark" onClick={() => moves.performSwap(true)}>
                Yes, really swap <kbd>Y</kbd>
              </button>
              <button className="btn btn-outline-dark" onClick={() => moves.performSwap(false)}>
                No, keep my own card <kbd>N</kbd>
              </button>
            </div>
          </>
        )}
      </>
    )
  }

  const ChoicesDisplay = ({ G }) => {
    const role = G.chosenRole
    switch (role) {
      case 'bishop':
        const bishopTargets = getValidBishopTargets(G, playerID)
        return (
          <>
            <div className="row">
              <h3>Choose who to take from:</h3>
            </div>
            <DisplayTargets targets={bishopTargets} onChooseTarget={onChooseRoleTarget} />
          </>
        )
      case 'witch':
        const otherPlayers = _.omit(G.scores, playerID)
        return (
          <>
            <h3>Choose who you want to swap fortunes with:</h3>
            <DisplayTargets
              targets={Object.keys(otherPlayers)}
              onChooseTarget={onChooseRoleTarget}
            />
          </>
        )
      default:
        return null
    }
  }

  const RoleChoices = ({ roles, onChoose }) => {
    return (
      <div className="row g-2">
        {roles.map((role, i) => (
          <div key={role} className="col-6 col-md-2">
            <button className="role-choice-btn w-100" data-role={role} onClick={() => onChoose(role)}>
              <img
                src={`/${role}_action.jpg`}
                alt={role}
                className="role-choice-btn__image"
                onError={(e) => { e.target.style.display = 'none' }}
              />
              <span className="role-choice-btn__label">{role} <kbd>{i + 1}</kbd></span>
            </button>
          </div>
        ))}
      </div>
    )
  }

  const DisplayChoices = ({ choices, onChoose }) => {
    return (
      <div className="row">
        {choices.map((choice, i) => {
          return (
            <div className="col-4 col-md-2 pb-3" key={`${choice}-button`}>
              <button className="btn btn-outline-dark" onClick={() => onChoose(choice)}>
                {choice} <kbd className="ms-1">{i + 1}</kbd>
              </button>
            </div>
          )
        })}
      </div>
    )
  }

  const getResolveButtonText = (role) => {
    if (role === 'king') return 'Take 3 coins from bank'
    if (role === 'queen') return 'Take 2 coins from bank'
    if (role === 'judge') return `Take ${G.coinsOnCourt} coins from courthouse`
    if (role === 'witch') return 'Swap fortunes'
    if (role === 'bishop') return 'Take 2 coins from target'
    if (role === 'thief') return 'Take a coin from each neighbor'
    if (role === 'widow') return 'Raise score to 10'
    if (role === 'fool') return 'Take 1 coin, swap two roles'
    if (role === 'cheat') return G.scores[ctx.currentPlayer] >= 10 ? 'Win the game' : 'Do nothing'
    return 'Resolve'
  }

  const actionOptions = swapRequired(G, ctx) ? ['swap'] : ['roleplay', 'swap', 'look']

  const renderActionArea = () => {
    // Game over
    if (ctx.gameover) {
      return (
        <>
          <h2>Game Over!</h2>
          <div className="lead">Winner: {playerNames[ctx.gameover.winner]}</div>
        </>
      )
    }

    // resolveRole phase
    if (ctx.phase === 'resolveRole') {
      if (G.noValidRolePlayer) {
        return (
          <>
            <h3>Nobody was the {G.chosenRole}</h3>
            {G.challengingPlayers.length > 0 && <RevealedPlayersDisplay G={G} />}
            {ctx.currentPlayer === playerID ? (
              <div className="row">
                <button className="btn btn-outline-dark" onClick={() => moves.finishRolePhase()}>
                  Okay, end turn <kbd>Enter</kbd>
                </button>
              </div>
            ) : (
              <p>Waiting for {playerNames[ctx.currentPlayer]}...</p>
            )}
          </>
        )
      }

      if (ctx.currentPlayer === playerID) {
        const resolveButtonText = getResolveButtonText(G.chosenRole)
        const canResolve = !roleNeedsTarget(G.chosenRole) || G.roleTarget !== null
        return (
          <>
            <div className="mb-2">
              <img
                src={`/${G.chosenRole}_action.jpg`}
                alt={G.chosenRole}
                className="action-image"
                onError={(e) => { e.target.style.display = 'none' }}
              />
            </div>
            <div className="text-center mb-3">
              <h2 className="role-title">{G.chosenRole}</h2>
              <p className="text-muted mb-1">You hold <strong>{G.scores[playerID]}</strong> coins</p>
            </div>
            {G.challengingPlayers.length > 0 && <RevealedPlayersDisplay G={G} />}
            <ChoicesDisplay G={G} />
            {canResolve && (
              <div className="text-center pt-3">
                <button className="btn btn-outline-dark" onClick={resolveRole}>
                  {resolveButtonText} <kbd>Enter</kbd>
                </button>
              </div>
            )}
          </>
        )
      }

      return (
        <>
          <div className="mb-2">
            <img
              src={`/${G.chosenRole}_action.jpg`}
              alt={G.chosenRole}
              className="action-image"
              onError={(e) => { e.target.style.display = 'none' }}
            />
          </div>
          {G.challengingPlayers.length > 0 && <RevealedPlayersDisplay G={G} />}
          <p>Waiting for the {G.chosenRole} ({playerNames[ctx.currentPlayer]}) to play...</p>
        </>
      )
    }

    // Challenge phase (role declared, not yet resolving)
    if (G.chosenRole !== null) {
      if (ctx.currentPlayer === playerID) {
        return (
          <>
            <h2 className="role-title mb-1">{G.chosenRole}</h2>
            <p className="text-muted mb-3">Your claim is on the table — others may still challenge</p>
            {waitToForce ? (
              <button className="btn btn-outline-dark disabled">Proceed (wait)</button>
            ) : (
              <button className="btn btn-outline-dark" onClick={() => moves.forceResolve()}>
                Proceed <kbd>Enter</kbd>
              </button>
            )}
          </>
        )
      }
      if (ctx.activePlayers && Object.keys(ctx.activePlayers).includes(playerID)) {
        return <ChallengeDisplay {...props} />
      }
      return <p className="text-muted">{playerNames[ctx.currentPlayer]} has made their claim — awaiting responses</p>
    }

    // Your turn
    if (ctx.currentPlayer === playerID) {
      if (G.chosenAction === null) {
        return (
          <>
            <h4>Choose your action:</h4>
            <DisplayChoices choices={actionOptions} onChoose={onChooseAction} />
          </>
        )
      }

      if (G.chosenAction === 'look') {
        return (
          <div className="pt-4">
            <img
              src={`/${G.roles[playerID]}_action.jpg`}
              alt={G.roles[playerID]}
              className="action-image"
              onError={(e) => { e.target.style.display = 'none' }}
            />
            <p>Your role: {G.roles[playerID]}</p>
            <button className="btn btn-outline-dark" onClick={() => moves.endTurn()}>
              Okay, end turn <kbd>Enter</kbd>
            </button>
          </div>
        )
      }

      if (G.chosenAction === 'roleplay') {
        if (G.chosenRole) {
          const resolveLabel = getResolveButtonText(G.chosenRole)
          return (
            <>
              <h2 className="role-title mb-1">{G.chosenRole}</h2>
              <p className="text-muted mb-3">Your claim is on the table — others may still challenge</p>
              {waitToForce ? (
                <button className="btn btn-outline-dark disabled">{resolveLabel} (wait)</button>
              ) : (
                <button className="btn btn-outline-dark" onClick={() => moves.forceResolve()}>
                  {resolveLabel} <kbd>Enter</kbd>
                </button>
              )}
            </>
          )
        }
        return (
          <>
            <h4 className="mb-4">Choose your role:</h4>
            <RoleChoices
              roles={G.roleList}
              onChoose={(choice) => {
                moves.declareRole(choice)
                setWaitToForce(true)
                window.setTimeout(() => setWaitToForce(false), settings.secondsBeforeForceAllowed * 1000)
              }}
            />
          </>
        )
      }

      if (G.chosenAction === 'swap') {
        return <SwapDisplay {...props} />
      }
    }

    // Another player is looking at their card
    if (G.chosenAction === 'look') {
      return (
        <>
          <img
            src="/look_action.jpg"
            alt="Looking at card"
            className="action-image"
            onError={(e) => { e.target.style.display = 'none' }}
          />
          <p className="text-muted">{playerNames[ctx.currentPlayer]} is secretly looking at their card...</p>
        </>
      )
    }

    // Default: waiting for turn
    return (
      <p className="text-muted">
        Waiting for {playerNames[ctx.currentPlayer]}'s turn...
      </p>
    )
  }

  return (
    <div className="container">
      {/* Zone 1: Status Bar */}
      <div className="status-bar">
        <p>
          You are: {playerNames[playerID]} {ctx.currentPlayer === playerID && '(your turn)'}
        </p>
      </div>

      {/* Zone 2: Action Area */}
      <div className="action-area" style={{ minHeight: '240px' }}>
        {renderActionArea()}
      </div>

      {/* Zone 3: Player Board */}
      <PlayerDisplay {...props} />

      {/* Zone 4: Event Log */}
      <div className="row pt-3">
        {G.logs && (
          <ul className="log">
            {G.logs.map((log, i) => {
              if (!log) return null
              return <li key={`log-${i}`}>{getActionString(log, playerNames)}</li>
            })}
          </ul>
        )}
      </div>

      {/* Zone 5: Footer */}
      <div className="row">
        <p>
          <button className="btn btn-outline-dark" onClick={() => setDisplayGuide(true)}>
            Guide
          </button>
        </p>
      </div>
      <div className="row shortcuts-section">
        {showShortcuts && (
          <div className="col">
            <div className="card p-3 mb-3">
              <h5>Keyboard Shortcuts</h5>
              <ul className="list-unstyled mb-0">
                <li><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> … — Choose option</li>
                <li><kbd>S</kbd> — Swap action</li>
                <li><kbd>R</kbd> — Roleplay action</li>
                <li><kbd>L</kbd> — Look action</li>
                <li><kbd>Y</kbd> / <kbd>N</kbd> — Yes / No (swap)</li>
                <li><kbd>C</kbd> — Claim "I am the [character]!"</li>
                <li><kbd>A</kbd> — Pass</li>
                <li><kbd>Enter</kbd> — Confirm / Resolve / End turn</li>
                <li><kbd>?</kbd> / <kbd>H</kbd> — Toggle this help</li>
              </ul>
            </div>
          </div>
        )}
        <p>
          <button className="btn btn-outline-dark" onClick={() => setShowShortcuts((s) => !s)}>
            Shortcuts {showShortcuts ? '▲' : '▼'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Board
