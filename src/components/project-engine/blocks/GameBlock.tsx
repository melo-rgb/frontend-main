import { MemoryMatrix } from '@/components/games/memory-matrix/MemoryMatrix';
import { useTranslation } from 'react-i18next';

interface Props {
    gameId: string;
}

const GameMap: Record<string, React.ComponentType> = {
    'memory-matrix': MemoryMatrix,
};

export const GameBlock: React.FC<Props> = ({ gameId }) => {
    const { t } = useTranslation();
    const GameComponent = GameMap[gameId];

    if (!GameComponent) {
        return <div className="p-4 text-center text-red-500">{t('Game "{{gameId}}" not found', { gameId })}</div>;
    }

    return (
        <div className="px-6 mb-8">
            <GameComponent />
        </div>
    );
};
