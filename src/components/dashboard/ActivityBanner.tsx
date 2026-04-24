import { useEffect, useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { ArrowRight } from 'lucide-react'
import { apiFetch } from '@/api/client'

type HomeBanner = {
  id?: string | number
  slot?: string
  titleSmall?: string
  title?: string
  subtitle?: string
  buttonText?: string
  imageUrl?: string
  linkType?: string
  linkTarget?: string
}

export function ActivityBanner() {
  const [banners, setBanners] = useState<HomeBanner[]>([])

  useEffect(() => {
    let cancelled = false
    apiFetch<{ data?: HomeBanner[] }>('/home/banners')
      .then((res) => {
        if (cancelled) return
        setBanners(res?.data || [])
      })
      .catch(() => {
        // keep fallback UI
      })
    return () => {
      cancelled = true
    }
  }, [])

  const topBanner = useMemo(
    () => banners.find((b) => b.slot === 'HOME_TOP'),
    [banners],
  )

  const fallbackBanner: HomeBanner = {
    slot: 'HOME_TOP',
    titleSmall: 'Featured',
    title: 'Welcome to Level Up',
    subtitle: 'Explore tasks and earn rewards',
    buttonText: 'Explore',
    imageUrl: '',
    linkType: '',
    linkTarget: '',
  }

  const bannerToShow = topBanner || fallbackBanner

  if (!bannerToShow) {
    return null
  }

  return (
    <div className="w-full px-6 mb-10 pt-24">
      <div
        className="relative w-full overflow-hidden rounded-3xl aspect-[2/1] or-aspect-[16/9] group cursor-pointer shadow-lg"
        onClick={() => {
          if (!bannerToShow.linkTarget) return
          if (bannerToShow.linkType === 'URL') {
            window.location.href = bannerToShow.linkTarget
            return
          }
          if (bannerToShow.linkType === 'TASK') {
            window.location.href = `/task?taskid=${bannerToShow.linkTarget}`
            return
          }
          if (bannerToShow.linkType === 'TASKGROUP') {
            window.location.href = `/quest/${bannerToShow.linkTarget}`
          }
        }}
      >
        {/* Background Image / Gradient */}
        {!bannerToShow.imageUrl && (
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/60 via-indigo-500/50 to-purple-500/40 backdrop-blur-3xl"></div>
        )}
        {bannerToShow.imageUrl ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bannerToShow.imageUrl}')` }}
          />
        ) : null}

        {/* Glass Overlay Content */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col items-start justify-end text-white">
          <Badge className="mb-3 bg-white/30 hover:bg-white/40 text-white backdrop-blur-md border border-white/20 font-unbounded tracking-wider text-[10px] uppercase shadow-none ring-0">
            {bannerToShow.titleSmall}
          </Badge>
          <h3 className="text-2xl sm:text-3xl font-black font-unbounded uppercase tracking-tight leading-none mb-2 drop-shadow-lg">
            {bannerToShow.title}
          </h3>
          <p className="text-xs sm:text-sm text-white/90 font-medium mb-4 line-clamp-2 drop-shadow-md">
            {bannerToShow.subtitle}
          </p>
          <div className="flex items-center text-[11px] font-bold uppercase tracking-widest text-primary-foreground">
            {bannerToShow.buttonText}{' '}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[50px] rounded-full pointer-events-none"></div>
      </div>
    </div>
  )
}
