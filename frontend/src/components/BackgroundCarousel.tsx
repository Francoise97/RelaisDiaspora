import { useEffect, useState } from 'react'
import fondCollage from '../assets/fond-collage.webp'
import fondMains from '../assets/fond-mains.webp'
import fondMarche from '../assets/fond-marche.webp'
import fondVisages from '../assets/fond-visages.webp'

// Diaporama d'images décoratives, fixe derrière toutes les pages, avec un voile pour garder le texte lisible.
// Respecte « réduire les animations » : dans ce cas, l'image reste fixe.
const IMAGES = [fondMains, fondCollage, fondVisages, fondMarche]
const DELAY_MS = 7000

export default function BackgroundCarousel({ variant }: { variant: 'home' | 'page' }) {
  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)

  // Les images suivantes ne se chargent qu'après l'affichage de la page, pour ne pas la ralentir
  useEffect(() => {
    const ready = () => setLoaded(true)
    if (document.readyState === 'complete') ready()
    else window.addEventListener('load', ready, { once: true })
    return () => window.removeEventListener('load', ready)
  }, [])

  useEffect(() => {
    if (!loaded || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % IMAGES.length), DELAY_MS)
    return () => window.clearInterval(id)
  }, [loaded])

  const overlay =
    variant === 'home'
      ? 'max-md:bg-white/70 md:bg-gradient-to-r md:from-white/45 md:via-white/10 md:to-transparent'
      : 'bg-black/10'

  return (
    <div aria-hidden="true" className="pointer-events-none">
      {IMAGES.map((src, i) =>
        i === 0 || loaded ? (
          <img
            key={src}
            src={src}
            alt=""
            className={`fixed inset-0 -z-20 h-full w-full object-cover object-center transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : null,
      )}
      <div className={`fixed inset-0 -z-10 transition-colors duration-500 ${overlay}`} />
    </div>
  )
}
