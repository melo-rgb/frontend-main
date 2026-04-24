import { Helmet } from 'react-helmet-async';
import { useNavigate } from '@tanstack/react-router';
import { Play, Gamepad2 } from 'lucide-react';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { TopNav } from '@/components/dashboard/TopNav';
import { BottomTabBar } from '@/components/dashboard/BottomTabBar';
import { Card } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useMemo } from 'react';
import { getGamePlayMs, fmtDuration } from '@/lib/utils';
import { Clock } from 'lucide-react';
import { gameRegistry, titleize, type GameMeta } from '@/data/game-registry';

// Recent game IDs — could later be driven by user play history
const RECENT_IDS = ['darkninja', 'freedomroad', 'isagame'];

const recentGames = gameRegistry.filter((g) => RECENT_IDS.includes(g.id));

// Featured Game Banner Component
const FeaturedGameBanner = ({ game, onClick }: { game: GameMeta, onClick: () => void }) => {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);

  // Set up scroll tracking for the banner element
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // Transform the scroll progress into a Y translation value for the parallax effect.
  // We move it from -20% to 20% to create the parallax illusion.
  const y = useTransform(scrollYProgress, [0, 1], ["-20%", "20%"]);

  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`relative w-full h-48 md:h-56 rounded-3xl overflow-hidden mb-8 cursor-pointer group shadow-xl border border-white/10`}
    >
      {game.bgImage && (
        <motion.img
          src={game.bgImage}
          alt={game.id}
          style={{ y, scale: 1.4 }}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-90 group-hover:opacity-100 transition-opacity duration-700 will-change-transform"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-colors duration-500 pointer-events-none" />
      <div className="absolute top-4 left-4 flex gap-2 pointer-events-none">
        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white/90 text-[10px] font-bold uppercase tracking-wider border border-white/10 shadow-sm">
          {t('Featured', 'Featured')}
        </span>
      </div>
      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between pointer-events-none">
        <div>
          <h2 className="text-3xl font-black font-unbounded text-white drop-shadow-md tracking-tight mb-1">
            {game.name || titleize(game.id)}
          </h2>
          {game.subtitle && (
            <p className="text-white/80 text-sm font-medium drop-shadow-sm">{t(game.subtitle, game.subtitle)}</p>
          )}
        </div>
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full w-12 h-12 bg-white text-black font-normal pointer-events-auto shadow-lg transform group-hover:scale-110 group-hover:-rotate-12 transition-all duration-300 border-0 flex-shrink-0"
        >
          <Play className="w-5 h-5 ml-1" />
        </Button>
      </div>
    </div>
  );
};

// Component for a reusable GameCard
const GameCard = ({ game, index, onClick }: { game: GameMeta, index: number, onClick: () => void }) => {
  const { t } = useTranslation();
  // Generate diverse gradient colors for cards based on index
  const colors = [
    "from-purple-600 to-indigo-600",
    "from-blue-500 to-cyan-500",
    "from-pink-500 to-rose-500",
    "from-green-500 to-emerald-500",
    "from-amber-500 to-orange-500",
    "from-violet-500 to-fuchsia-500"
  ];
  const cardColor = colors[index % colors.length];

  // Get total play time for this game
  const playTimeMs = useMemo(() => getGamePlayMs(game.id), [game.id]);

  return (
    <Card
      onClick={onClick}
      className="group relative overflow-hidden rounded-[2rem] border-white/30 bg-white/40 dark:bg-black/20 backdrop-blur-xl hover:bg-white/60 hover:shadow-lg transition-all duration-300 cursor-pointer p-4 h-full flex flex-col justify-between"
    >
      {/* Icon Top Section */}
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md bg-gradient-to-br ${cardColor}`}>
          <Gamepad2 className="w-6 h-6" />
        </div>
        <div className="w-8 h-8 rounded-full bg-white/50 dark:bg-black/40 flex items-center justify-center text-foreground transform group-hover:scale-110 group-hover:-rotate-12 group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-sm">
          <Play className="w-4 h-4 ml-0.5" />
        </div>
      </div>

      {/* Middle Section (Title & Tags & Time) */}
      <div className="flex-1 mt-2">
        <h3 className="font-bold font-unbounded text-sm leading-tight group-hover:text-primary transition-colors mb-2">
          {game.name || titleize(game.id)}
        </h3>
        <div className="flex items-center flex-wrap gap-2">
          <span className="px-2 py-0.5 rounded-md bg-foreground/10 text-foreground/80 text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm border border-foreground/5">
            {t(game.tag, game.tag)}
          </span>
          {playTimeMs > 0 && (
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground opacity-80 pl-1 border-l border-foreground/10">
              <Clock className="w-3 h-3" />
              {fmtDuration(playTimeMs)}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};

export function GamesHub() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const featuredGame = gameRegistry.find(g => g.id === 'jellydoods') || gameRegistry[0];

  return (
    <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
      {/* Global Animated Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <AnimatedBackground backgroundImage="/dashboard-bg.jpeg" enableScrollRotation={true} />
      </div>

      <Helmet>
        <title>{t('Mini Games')} | Level Up</title>
      </Helmet>

      <TopNav />

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent pt-24">

        <section className="px-6 mb-8">
          <div className="flex flex-col gap-2 mb-8">
            <h1 className="text-3xl font-black font-unbounded uppercase tracking-tight">{t('Mini Games')}</h1>
            <p className="text-sm font-medium text-muted-foreground">{t('Game Center Subtitle')}</p>
          </div>

          <FeaturedGameBanner
            game={featuredGame}
            onClick={() => navigate({ to: '/games/$gameId', params: { gameId: featuredGame.id } })}
          />

          {/* Recent Games Section */}
          <div className="mb-8">
            <h2 className="text-xl font-black font-unbounded mb-4">{t('Recent Games')}</h2>
            <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-6 px-6">
              {recentGames.map((game, index) => (
                <div key={`recent-${game.id}`} className="w-[240px] flex-shrink-0 snap-always snap-center">
                  <GameCard
                    game={game}
                    index={index}
                    onClick={() => navigate({ to: '/games/$gameId', params: { gameId: game.id } })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* All Games Section */}
          <div>
            <h2 className="text-xl font-black font-unbounded mb-4">{t('All Games')}</h2>
            <div className="grid grid-cols-2 gap-4">
              {gameRegistry.map((game, index) => (
                <GameCard
                  key={`all-${game.id}`}
                  game={game}
                  index={index}
                  onClick={() => navigate({ to: '/games/$gameId', params: { gameId: game.id } })}
                />
              ))}
            </div>
          </div>
        </section>

        <div className="h-8" />
      </main>

      <BottomTabBar />
    </div>
  );
}
