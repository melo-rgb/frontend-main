// Anome One dedicated Game block wrapper
import { GameBlock } from '../GameBlock';

export const AnomeOneGameBlock: React.FC<React.ComponentProps<typeof GameBlock>> = (props) => {
    return <GameBlock {...props} />;
};
