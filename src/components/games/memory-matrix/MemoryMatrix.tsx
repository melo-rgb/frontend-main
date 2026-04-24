import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Sparkles, Trophy, Shuffle, X, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import Backside from './assets/backside.svg';
import Card1 from './assets/card1.png';
import Card2 from './assets/card2.png';
import Card3 from './assets/card3.png';
import Card4 from './assets/card4.png';
import Card5 from './assets/card5.png';
import Card6 from './assets/card6.png';
import Card7 from './assets/card7.png';
import Card8 from './assets/card8.png';
import Card9 from './assets/card9.png';
import Card10 from './assets/card10.png';

const CARD_ASSETS = [
    Card1, Card2, Card3, Card4, Card5,
    Card6, Card7, Card8, Card9, Card10
];

type Card = {
    id: number;
    isStar: boolean;
    imageId?: string; // Specific image for this card
};

type GameState = 'idle' | 'shuffling' | 'playing' | 'won' | 'lost';

const LEVEL_CONFIG = {
    1: { targets: 1, movesPerTarget: 1, winsRequired: 3, nextLevel: 2 },
    2: { targets: 1, movesPerTarget: 2, winsRequired: 3, nextLevel: 3 },
    3: { targets: 2, movesPerTarget: 1, winsRequired: 4, nextLevel: 4 },
    4: { targets: 2, movesPerTarget: 2, winsRequired: 4, nextLevel: 5 },
    5: { targets: 2, movesPerTarget: 3, winsRequired: 4, nextLevel: 6 },
    6: { targets: 3, movesPerTarget: 1, winsRequired: 5, nextLevel: 7 },
    7: { targets: 3, movesPerTarget: 2, winsRequired: 5, nextLevel: 8 },
    8: { targets: 3, movesPerTarget: 3, winsRequired: 5, nextLevel: null },
};

export function MemoryMatrix() {
    const { t } = useTranslation();
    const [level, setLevel] = useState(1);
    const [winsInLevel, setWinsInLevel] = useState(0);
    const [totalWins, setTotalWins] = useState(0);
    const [gameState, setGameState] = useState<GameState>('idle');

    // Cards state
    const [cards, setCards] = useState<Card[]>(
        Array.from({ length: 9 }).map((_, i) => ({ id: i, isStar: false }))
    );

    // Track flipped cards: IDs of cards that are currently face up
    const [flippedCards, setFlippedCards] = useState<number[]>([]);

    // Track correct finds for multi-target levels
    const [foundTargets, setFoundTargets] = useState<number[]>([]);

    // Keep track of the last played cards for download
    const [lastWonCards, setLastWonCards] = useState<string[]>([]);

    const getRandomImages = (count: number) => {
        // Shuffle assets and pick 'count' unique images
        const shuffled = [...CARD_ASSETS].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    };

    // Initialize/Reset Round
    const resetGame = (nextLevel?: number) => {
        const activeLevel = nextLevel || level;
        const config = LEVEL_CONFIG[activeLevel as keyof typeof LEVEL_CONFIG] || LEVEL_CONFIG[1];

        setGameState('idle');
        setFlippedCards([]);
        setFoundTargets([]);
        setLastWonCards([]);

        // Generate 9 Cards with Unique Images
        // We have 10 assets, so we can give every card on the 3x3 grid a unique image.
        const selectedImages = getRandomImages(9);
        const newCards = Array.from({ length: 9 }).map((_, i) => ({
            id: i,
            isStar: false,
            imageId: selectedImages[i]
        } as Card));

        // Select Targets
        let targetsSet = 0;
        const targetIndices = new Set<number>();

        while (targetsSet < config.targets) {
            const idx = Math.floor(Math.random() * 9);
            if (!targetIndices.has(idx)) {
                targetIndices.add(idx);
                newCards[idx].isStar = true;
                targetsSet++;
            }
        }

        setCards(newCards);

        // Show targets initially - Flip up all start cards
        const targetIds = newCards.filter(c => c.isStar).map(c => c.id);
        const initialFlipped = [...targetIds];

        // For visual clarity, ensure targets are revealed
        setFlippedCards(initialFlipped);
    };



    // Helper to move a specific card ID
    const performSwapForCardId = async (currentCards: Card[], cardId: number) => {
        const fromIndex = currentCards.findIndex(c => c.id === cardId);
        if (fromIndex === -1) return currentCards;

        // Pick random non-target dest
        let toIndex = Math.floor(Math.random() * 9);
        while (currentCards[toIndex].isStar) {
            toIndex = Math.floor(Math.random() * 9);
        }

        const newCards = [...currentCards];
        const temp = newCards[fromIndex];
        newCards[fromIndex] = newCards[toIndex];
        newCards[toIndex] = temp;

        return newCards;
    };

    const handleStart = async () => {
        if (gameState !== 'idle') return;

        // 1. Hide targets
        setFlippedCards([]);
        setGameState('shuffling');

        // Wait for flip down
        await new Promise(r => setTimeout(r, 600));

        const config = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG] || LEVEL_CONFIG[1];
        let currentCardState = [...cards];

        // Create a move queue: each target moves 'movesPerTarget' times.
        const targetIds = currentCardState.filter(c => c.isStar).map(c => c.id);
        let moveQueue: number[] = [];

        targetIds.forEach(id => {
            for (let i = 0; i < config.movesPerTarget; i++) {
                moveQueue.push(id);
            }
        });

        // Shuffle the move queue so we don't always move Target A then Target B
        moveQueue.sort(() => 0.5 - Math.random());

        // Perform Moves
        for (let i = 0; i < moveQueue.length; i++) {
            // Small delay between multiple moves
            if (i > 0) await new Promise(r => setTimeout(r, 400));

            const cardIdToMove = moveQueue[i];
            currentCardState = await performSwapForCardId(currentCardState, cardIdToMove);
            setCards(currentCardState);

            // Wait for move animation
            await new Promise(r => setTimeout(r, 600));
        }

        // Final settle delay
        await new Promise(r => setTimeout(r, 200));
        setGameState('playing');
    };

    const handleCardClick = (card: Card) => {
        if (gameState !== 'playing') return;
        if (flippedCards.includes(card.id)) return; // Already revealed

        setFlippedCards(prev => [...prev, card.id]);

        if (card.isStar) {
            const config = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG];
            const newFound = [...foundTargets, card.id];
            setFoundTargets(newFound);

            // Check win condition
            if (newFound.length >= config.targets) {
                // Determine which images were found for download buttons
                const wonImages = cards.filter(c => c.isStar).map(c => c.imageId!).filter(Boolean);
                setLastWonCards(wonImages);
                handleWin();
            }
        } else {
            setGameState('lost');
        }
    };

    const handleWin = () => {
        setGameState('won');
        setTotalWins(w => w + 1);

        const newWinsInLevel = winsInLevel + 1;
        setWinsInLevel(newWinsInLevel);

        const config = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG];

        // Level Up Check
        if (config.nextLevel && newWinsInLevel >= config.winsRequired) {
            // Promote to next level
            setTimeout(() => {
                setLevel(config.nextLevel!);
                setWinsInLevel(0);
                resetGame(config.nextLevel!);
            }, 1000);
        }
    };

    const handleDownloadAll = async () => {
        for (let i = 0; i < lastWonCards.length; i++) {
            const imageUrl = lastWonCards[i];
            const link = document.createElement('a');
            link.href = imageUrl;
            link.download = `memory-card-${Date.now()}-${i}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            await new Promise(r => setTimeout(r, 500));
        }
    };

    // Initial setup
    useEffect(() => {
        resetGame();
    }, []);

    // Manual start or reset handler
    const handleResetOrNext = () => {
        // Blur active element to prevent touch state from sticking on mobile
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }

        if (gameState === 'lost') {
            // Reset to level 1 for a fresh start
            setLevel(1);
            setWinsInLevel(0);
            setTotalWins(0); // Optional: reset total wins or keep them as a high score? Usually reset on game over.
            resetGame(1);
        } else {
            // Just sub-round reset or next level handled elsewhere
            resetGame();
        }
    };

    return (
        <div className="w-full max-w-[340px] mx-auto p-6 bg-[#0a0a0a]/80 backdrop-blur-xl rounded-[32px] border border-white/10 shadow-2xl relative overflow-hidden flex flex-col items-center">

            {/* Header: Title & Stats */}
            <div className="w-full flex justify-between items-start mb-2">
                <div>
                    <h2 className="text-xl font-black font-unbounded text-white tracking-tight uppercase leading-none mb-1">
                        {t('Memory Matrix')}
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold font-unbounded text-white/40 tracking-wider">{t('LEVEL {{level}}', { level })}</span>
                        {/* Progress dots */}
                        <div className="flex gap-1 items-center">
                            {[...Array((LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG] || LEVEL_CONFIG[1]).winsRequired)].map((_, i) => (
                                <div key={i} className={cn("w-1.5 h-1.5 rounded-full transition-colors duration-300", i < winsInLevel ? "bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.8)]" : "bg-white/10")} />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 bg-yellow-500/10 px-2.5 py-1 rounded-full border border-yellow-500/20">
                    <Trophy className="w-3 h-3 text-yellow-500" />
                    <span className="text-[10px] font-bold font-unbounded text-yellow-500">{totalWins}</span>
                </div>
            </div>

            {/* Status Text */}
            <div className="h-8 mb-4 w-full flex items-center justify-center">
                {gameState === 'idle' && <span className="text-xs text-white/50">{t('Memorize the Cards')}</span>}
                {gameState === 'shuffling' && <span className="text-xs text-purple-400 font-bold animate-pulse">{t('Shuffling...')}</span>}
                {gameState === 'playing' && <span className="text-xs text-white text-shadow-glow">{t('Find the Cards!')}</span>}
                {gameState === 'won' && <span className="text-sm text-yellow-500 font-black font-unbounded bounce-in">{t('Perfect!')}</span>}
                {gameState === 'lost' && <span className="text-sm text-red-500 font-bold">{t('Oops! Try again.')}</span>}
            </div>

            {/* Game Board */}
            <div className="relative w-full mb-6">
                <motion.div
                    layout
                    className="grid grid-cols-3 gap-3"
                >
                    {cards.map((card) => {
                        const isFlipped = flippedCards.includes(card.id);
                        return (
                            <motion.div
                                layout
                                key={card.id}
                                transition={{
                                    layout: { type: "spring", stiffness: 300, damping: 30 },
                                }}
                                onClick={() => handleCardClick(card)}
                                className={cn(
                                    "relative cursor-pointer perspective-1000 aspect-[21/25]",
                                    gameState === 'playing' ? "hover:scale-[1.02] active:scale-95" : ""
                                )}
                            >
                                <motion.div
                                    className="w-full h-full relative"
                                    initial={false}
                                    animate={{ rotateY: isFlipped ? 0 : 180 }}
                                    transition={{ duration: 0.4, ease: "backOut" }}
                                    style={{ transformStyle: "preserve-3d" }}
                                >
                                    {/* Front (Star or X) */}
                                    <div className={cn(
                                        "absolute inset-0 w-full h-full backface-hidden",
                                        "bg-[#1E1E1E]",
                                        card.isStar && "border-2 border-purple-500/50 rounded-[7px]",
                                        gameState === 'lost' && !card.isStar && isFlipped ? "border-2 border-red-500/50 rounded-[7px]" : ""
                                    )}
                                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(0deg)' }}
                                    >
                                        {(card.imageId) && (
                                            <img
                                                src={card.imageId}
                                                alt="Card Front"
                                                className="absolute inset-0 w-full h-full object-cover rounded-[7px]"
                                            />
                                        )}

                                        <div className="absolute inset-0 flex items-center justify-center">
                                            {card.isStar ? (
                                                <Sparkles className="w-8 h-8 text-purple-400 animate-pulse drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                                            ) : (
                                                gameState === 'lost' && isFlipped && <X className="w-8 h-8 text-red-400" />
                                            )}
                                        </div>
                                    </div>

                                    {/* Back (Cover) */}
                                    <div
                                        className="absolute inset-0 w-full h-full backface-hidden"
                                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                                    >
                                        <img
                                            src={Backside}
                                            alt="Card Back"
                                            className="w-full h-full object-cover border border-white/20 rounded-[7px]"
                                        />
                                    </div>
                                </motion.div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>

            {/* All buttons always rendered, toggled via hidden */}
            <button
                onClick={handleStart}
                className={`w-full h-14 bg-white text-black font-unbounded font-black tracking-wide rounded-2xl shadow-lg active:scale-[0.98] transition-transform duration-150 ${gameState !== 'idle' ? 'hidden' : ''}`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
            >
                {t('START GAME')}
            </button>

            <div className={`w-full flex flex-col gap-3 ${gameState !== 'won' && gameState !== 'lost' ? 'hidden' : ''}`}>
                <button
                    onClick={handleResetOrNext}
                    className="w-full h-14 bg-white/10 text-white font-unbounded font-bold tracking-wide rounded-2xl border border-white/10 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform duration-150"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                    <RotateCcw className="w-4 h-4" />
                    {gameState === 'won' ? t('NEXT ROUND') : t('TRY AGAIN')}
                </button>

                {gameState === 'won' && lastWonCards.length > 0 && (
                    <button
                        onClick={handleDownloadAll}
                        className="w-full h-10 bg-transparent text-white/50 font-unbounded text-xs uppercase tracking-widest rounded-xl active:text-white transition-colors"
                    >
                        {t('Download Cards')}
                    </button>
                )}
            </div>

            <div className={`w-full h-14 flex items-center justify-center ${gameState !== 'shuffling' ? 'hidden' : ''}`}>
                <span className="text-white/40 font-unbounded font-bold flex items-center gap-2">
                    <Shuffle className="w-4 h-4 animate-spin" /> {t('SHUFFLING...')}
                </span>
            </div>

            <div className={`w-full h-14 flex items-center justify-center ${gameState !== 'playing' ? 'hidden' : ''}`}>
                <span className="text-white/20 font-unbounded text-xs uppercase tracking-widest">
                    {t('PICK A CARD')}
                </span>
            </div>
        </div>
    );
}
