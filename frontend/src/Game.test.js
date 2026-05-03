import { describe, test, expect, beforeAll } from 'bun:test'
import { Client } from 'boardgame.io/client'
import { Local } from 'boardgame.io/multiplayer'
import { Masquerade } from './Game'
import { setupRoles, setupScores, gameHasWinner, getRolePlayers, validRolePlayerExists } from './utils'
import { roleSets } from './config'

const makeInitialState = (overrides = {}) => {
  const numPlayers = 4
  const roles = {
    0: 'king',
    1: 'queen',
    2: 'bishop',
    3: 'judge',
  }
  return {
    roles,
    originalRoles: { ...roles },
    roleList: roleSets[numPlayers],
    scores: { 0: 6, 1: 6, 2: 6, 3: 6 },
    coinsOnCourt: 1,
    playersToPenalize: [],
    chosenRole: null,
    challengingPlayers: [],
    playersToShow: [],
    playerToAct: null,
    declarer: null,
    nextPlayer: 0,
    chosenAction: null,
    swapTarget: null,
    roleTarget: null,
    noValidRolePlayer: false,
    revealedPlayers: [],
    playerMustSwap: false,
    declaredAt: null,
    atLeastOneChallenger: false,
    logs: [null, null, null],
    ...overrides,
  }
}

describe('Game Setup', () => {
test('sets up with correct number of players', () => {
    const client = Client({ game: Masquerade, numPlayers: 4 })
    const { G, ctx } = client.store.getState()
    expect(ctx.numPlayers).toBe(4)
    expect(Object.keys(G.scores)).toHaveLength(4)
  })

  test('all players start with score 6', () => {
    const client = Client({ game: Masquerade, numPlayers: 4 })
    const { G } = client.store.getState()
    Object.values(G.scores).forEach((score) => {
      expect(score).toBe(6)
    })
  })
})

describe('Swap', () => {
  test('swapping cards exchanges roles between players', () => {
    const MasqSwap = {
      ...Masquerade,
      setup: ({ ctx }) => ({
        ...makeInitialState(),
      }),
    }
    const client = Client({ game: MasqSwap, numPlayers: 4, playerID: '0' })
    const { G: before } = client.store.getState()
    const myOldRole = before.roles['0']
    const targetOldRole = before.roles['3']

    client.moves.chooseSwapTarget('3')
    client.moves.performSwap(true)

    const { G: after } = client.store.getState()
    expect(after.roles['0']).toBe(targetOldRole)
    expect(after.roles['3']).toBe(myOldRole)
  })

  test('not swapping keeps roles the same', () => {
    const MasqSwap = {
      ...Masquerade,
      setup: ({ ctx }) => ({
        ...makeInitialState(),
      }),
    }
    const client = Client({ game: MasqSwap, numPlayers: 4, playerID: '0' })
    const { G: before } = client.store.getState()

    client.moves.chooseSwapTarget('3')
    client.moves.performSwap(false)

    const { G: after } = client.store.getState()
    expect(after.roles['0']).toBe(before.roles['0'])
    expect(after.roles['3']).toBe(before.roles['3'])
  })
})

describe('Declare Role & Challenge', () => {
  test('declaring king adds 3 coins and no challenger resolves to declarer', () => {
    const state = makeInitialState({
      roles: { 0: 'king', 1: 'queen', 2: 'bishop', 3: 'judge' },
    })
    // Use effectRoleAction directly to test role effects
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'king'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(9)
  })

  test('declaring queen adds 2 coins', () => {
    const state = makeInitialState({
      roles: { 0: 'queen', 1: 'king', 2: 'bishop', 3: 'judge' },
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'queen'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(8)
  })

  test('declaring judge takes coins from court', () => {
    const state = makeInitialState({
      roles: { 0: 'judge', 1: 'king', 2: 'bishop', 3: 'queen' },
      coinsOnCourt: 3,
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'judge'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(9)
    expect(state.coinsOnCourt).toBe(0)
  })

  test('witch swaps scores with target', () => {
    const state = makeInitialState({
      roles: { 0: 'witch', 1: 'king', 2: 'bishop', 3: 'judge' },
      scores: { 0: 4, 1: 8, 2: 6, 3: 6 },
      roleTarget: '1',
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'witch'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(8)
    expect(state.scores['1']).toBe(4)
  })

  test('bishop takes 2 from target and gives to actor', () => {
    const state = makeInitialState({
      roles: { 0: 'bishop', 1: 'king', 2: 'queen', 3: 'judge' },
      scores: { 0: 6, 1: 8, 2: 6, 3: 6 },
      roleTarget: '1',
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'bishop'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(8)
    expect(state.scores['1']).toBe(6)
  })

  test('cheat declares winner when score >= 10', () => {
    const state = makeInitialState({
      roles: { 0: 'cheat', 1: 'king', 2: 'bishop', 3: 'judge' },
      scores: { 0: 10, 1: 6, 2: 6, 3: 6 },
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'cheat'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.winner).toBe('0')
  })

  test('cheat does not win when score < 10', () => {
    const state = makeInitialState({
      roles: { 0: 'cheat', 1: 'king', 2: 'bishop', 3: 'judge' },
      scores: { 0: 9, 1: 6, 2: 6, 3: 6 },
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'cheat'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.winner).toBeUndefined()
  })

  test('widow sets score to 10 if below 10', () => {
    const state = makeInitialState({
      roles: { 0: 'widow', 1: 'king', 2: 'bishop', 3: 'judge' },
      scores: { 0: 4, 1: 6, 2: 6, 3: 6 },
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'widow'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(10)
  })

  test('thief steals 1 from each neighbor and gains 2', () => {
    const state = makeInitialState({
      roles: { 0: 'thief', 1: 'king', 2: 'bishop', 3: 'judge' },
      scores: { 0: 6, 1: 6, 2: 6, 3: 6 },
    })
    const ctx = { currentPlayer: '0', playOrderPos: 0, numPlayers: 4, playOrder: ['0', '1', '2', '3'] }

    state.chosenRole = 'thief'
    state.declarer = '0'
    state.challengingPlayers = []

    const { effectRoleAction } = require('./Game')
    effectRoleAction(state, ctx)
    expect(state.scores['0']).toBe(8)
    expect(state.scores['1']).toBe(5)
    expect(state.scores['3']).toBe(5)
  })
})

describe('validRolePlayerExists', () => {
  test('returns true when no challengers', () => {
    const state = makeInitialState({ chosenRole: 'king', challengingPlayers: [], declarer: '0' })
    expect(validRolePlayerExists(state)).toBe(true)
  })

  test('returns the declarer when they have the declared role', () => {
    const state = makeInitialState({
      roles: { 0: 'king', 1: 'queen', 2: 'bishop', 3: 'judge' },
      chosenRole: 'king',
      challengingPlayers: ['1'],
      declarer: '0',
    })
    expect(validRolePlayerExists(state)).toBe('0')
  })

  test('returns the challenger who has the role', () => {
    const state = makeInitialState({
      roles: { 0: 'queen', 1: 'king', 2: 'bishop', 3: 'judge' },
      chosenRole: 'king',
      challengingPlayers: ['1'],
      declarer: '0',
    })
    expect(validRolePlayerExists(state)).toBe('1')
  })

  test('returns false when nobody has the role', () => {
    const state = makeInitialState({
      roles: { 0: 'queen', 1: 'bishop', 2: 'judge', 3: 'cheat' },
      chosenRole: 'king',
      challengingPlayers: ['1', '3'],
      declarer: '0',
    })
    expect(validRolePlayerExists(state)).toBe(false)
  })
})

describe('getRolePlayers', () => {
  test('with no challengers, declarer is the role player', () => {
    const state = makeInitialState({
      roles: { 0: 'king', 1: 'queen', 2: 'bishop', 3: 'judge' },
      chosenRole: 'king',
      challengingPlayers: [],
      declarer: '0',
    })
    const { rolePlayers, falseClaimants } = getRolePlayers(state)
    expect(rolePlayers).toEqual(['0'])
    expect(falseClaimants).toEqual([])
  })

  test('correctly separates role players and false claimants', () => {
    const state = makeInitialState({
      roles: { 0: 'queen', 1: 'king', 2: 'bishop', 3: 'judge' },
      chosenRole: 'king',
      challengingPlayers: ['1', '2'],
      declarer: '0',
    })
    const { rolePlayers, falseClaimants } = getRolePlayers(state)
    expect(rolePlayers).toEqual(['1'])
    expect(falseClaimants).toEqual(['0', '2'])
  })
})

describe('gameHasWinner', () => {
  test('returns false when nobody has >= 13', () => {
    const state = makeInitialState({ scores: { 0: 6, 1: 6, 2: 6, 3: 6 } })
    expect(gameHasWinner(state)).toBe(false)
  })

  test('returns player id when someone has >= 13', () => {
    const state = makeInitialState({ scores: { 0: 13, 1: 6, 2: 6, 3: 6 } })
    expect(gameHasWinner(state)).toBe('0')
  })
})

describe('Choose Action Moves', () => {
  test('chooseAction sets chosenAction', () => {
    const client = Client({ game: Masquerade, numPlayers: 4, playerID: '0' })
    client.moves.chooseAction('swap')
    const { G } = client.store.getState()
    expect(G.chosenAction).toBe('swap')
  })

  test('chooseSwapTarget sets swapTarget', () => {
    const client = Client({ game: Masquerade, numPlayers: 4, playerID: '0' })
    client.moves.chooseSwapTarget('2')
    const { G } = client.store.getState()
    expect(G.swapTarget).toBe('2')
  })

  test('lookAtCard marks player in playersToShow', () => {
    const client = Client({ game: Masquerade, numPlayers: 4, playerID: '0' })
    client.moves.lookAtCard()
    const { G } = client.store.getState()
    expect(G.playersToShow['0']).toBe(true)
  })
})

describe('Multiplayer game flow', () => {
  test('player 0 declares a role and other players can challenge', () => {
    const spec = {
      game: Masquerade,
      numPlayers: 4,
      multiplayer: Local(),
    }
    const p0 = Client({ ...spec, playerID: '0' })
    const p1 = Client({ ...spec, playerID: '1' })

    p0.start()
    p1.start()

    p0.moves.declareRole('king')

    const state0 = p0.store.getState()
    expect(state0.G.chosenRole).toBe('king')
    expect(state0.G.declarer).toBe('0')
    expect(state0.ctx.activePlayers).toBeDefined()
  })
})