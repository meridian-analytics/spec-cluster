import * as Specviz from "@meridian-analytics/specviz"
import * as React from "react"

/**
 * Each viewer has its own Specviz.Audio.Provider, with its own transport.
 * This keeps them to one sound at a time: a viewer that starts playing
 * pauses the others. A paused viewer keeps its position, so pressing play
 * on it again continues from there.
 */
type Players = Map<string, () => void> // a viewer's key -> pause it

const Context = React.createContext<null | Players>(null)

export function Provider(props: { children: React.ReactNode }) {
  const [players] = React.useState<Players>(() => new Map())
  return <Context.Provider children={props.children} value={players} />
}

/** call inside a Specviz.Audio.Provider; `key` names this viewer */
export function useExclusivePlayback(key: string) {
  const players = React.useContext(Context)
  if (players == null)
    throw Error("useExclusivePlayback must be called within Players.Provider")
  const audio = Specviz.Audio.useContext()
  const pause = React.useEffectEvent(() => audio.transport.pause())
  React.useEffect(() => {
    players.set(key, pause)
    return () => {
      players.delete(key)
    }
  }, [key, players])
  const playing = audio.state.status == "playing"
  React.useEffect(() => {
    if (!playing) return
    for (const [other, pauseOther] of players) {
      if (other != key) pauseOther()
    }
  }, [key, players, playing])
}
