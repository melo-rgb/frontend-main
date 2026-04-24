import type { ContentBlock } from '@/types/project-engine';
import { HeroBlock } from './HeroBlock';
import { TaskGroupBlock } from './TaskGroupBlock';
import { BannerBlock } from './BannerBlock';
import { SpacerBlock } from './SpacerBlock';
import { StatsRowBlock } from './StatsRowBlock';
import { InviteBlock } from './InviteBlock';
import { ReferralListBlock } from './ReferralListBlock';
import { GameBlock } from './GameBlock';
import { UnlockBlock } from './UnlockBlock';
import { ProjectHeaderBlock } from './ProjectHeaderBlock';
import { TabbedContentBlock } from './TabbedContentBlock';
import { FeedBlock } from './FeedBlock';
import { DailyCheckInBlock } from './DailyCheckInBlock';
import { VideoWatchBlock } from './VideoWatchBlock';
import { StepProgressBlock } from './StepProgressBlock';
import { ExchangeListBlock } from './ExchangeListBlock';
import { UnlockedCardBlock } from './UnlockedCardBlock';
import { AnomeOneHeroBlock } from './anome-one/AnomeOneHeroBlock';
import { AnomeOneDailyCheckInBlock } from './anome-one/AnomeOneDailyCheckInBlock';
import { AnomeOneTaskGroupBlock } from './anome-one/AnomeOneTaskGroupBlock';
import { AnomeOneUnlockBlock } from './anome-one/AnomeOneUnlockBlock';
import { AnomeOneSpacerBlock } from './anome-one/AnomeOneSpacerBlock';
import { AnomeOneStatsRowBlock } from './anome-one/AnomeOneStatsRowBlock';
import { AnomeOneInviteBlock } from './anome-one/AnomeOneInviteBlock';
import { AnomeOneReferralListBlock } from './anome-one/AnomeOneReferralListBlock';
import { AnomeOneGameBlock } from './anome-one/AnomeOneGameBlock';
import { AnomeOneUnlockedCardBlock } from './anome-one/AnomeOneUnlockedCardBlock';
import { AnomeOneExchangeListBlock } from './anome-one/AnomeOneExchangeListBlock';
import { AnomeOneActionButtonsBlock } from './anome-one/AnomeOneActionButtonsBlock';


const BlockMap: Record<string, React.FC<any>> = {
    'Hero': HeroBlock,
    'TaskGroup': TaskGroupBlock,
    'Banner': BannerBlock,
    'Spacer': SpacerBlock,
    'StatsRow': StatsRowBlock,
    'Invite': InviteBlock,
    'ReferralList': ReferralListBlock,
    'Game': GameBlock,
    'Unlock': UnlockBlock,
    'ProjectHeader': ProjectHeaderBlock,
    'TabbedContent': TabbedContentBlock,
    'Feed': FeedBlock,
    'DailyCheckIn': DailyCheckInBlock,
    'VideoWatch': VideoWatchBlock,
    'StepProgress': StepProgressBlock,
    'ExchangeList': ExchangeListBlock,
    'UnlockedCard': UnlockedCardBlock,
    'AO_Hero': AnomeOneHeroBlock,
    'AO_DailyCheckIn': AnomeOneDailyCheckInBlock,
    'AO_TaskGroup': AnomeOneTaskGroupBlock,
    'AO_Unlock': AnomeOneUnlockBlock,
    'AO_Spacer': AnomeOneSpacerBlock,
    'AO_StatsRow': AnomeOneStatsRowBlock,
    'AO_Invite': AnomeOneInviteBlock,
    'AO_ReferralList': AnomeOneReferralListBlock,
    'AO_Game': AnomeOneGameBlock,
    'AO_UnlockedCard': AnomeOneUnlockedCardBlock,
    'AO_ExchangeList': AnomeOneExchangeListBlock,
    'AO_ActionButtons': AnomeOneActionButtonsBlock,
};

interface BlockRendererProps {
    block: ContentBlock;
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({ block }) => {
    const Component = BlockMap[block.type];

    if (!Component) {
        return null;
        return null;
    }

    return (
        <div style={block.style}>
            <Component {...block.props} />
        </div>
    );
};
