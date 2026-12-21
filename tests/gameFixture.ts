import { act, initialState, type GameState, type Action, type LocationId } from '../src/game'

export function start (location: LocationId = 'cargoHold'): GameState {
  return { ...initialState(), screen: 'game', location }
}

export function play (game: GameState, actions: Action[]) {
  return actions.reduce(act, game)
}
