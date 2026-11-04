import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { Home } from '@/components/home/Home'
import { Game } from '@/Game'
import { useRoute } from '@/lib/route'

export default function App() {
  const route = useRoute()
  const home = route.name === 'home'

  useEffect(() => {
    document.title = home ? 'Scam Range: Code Mat Do' : 'Play Scam Range'
    window.scrollTo({ top: 0 })
  }, [home])

  return (
    <MotionConfig reducedMotion="user">
      {home ? <Home /> : <Game route={route} />}
      <Toaster />
    </MotionConfig>
  )
}
