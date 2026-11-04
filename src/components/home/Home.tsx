import { Board } from './Board'
import { Footer, Ring, Sources } from './Closing'
import { DemoReel } from './DemoReel'
import { Hero } from './Hero'
import { Story } from './Story'
import { Week } from './Week'

/**
 * The home page reads like the game: daylight, then the night creeping in, then daylight again.
 * Each chapter is one flat field from the game's palette.
 */
export function Home() {
  return (
    <div id="top" className="overflow-x-clip">
      <Hero />
      <main>
        <Story />
        <DemoReel />
        <Week />
        <Board />
        <Sources />
        <Ring />
      </main>
      <Footer />
    </div>
  )
}
