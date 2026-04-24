export type ProjectTheme = {
    mode: 'dark' | 'light';
    colors: {
        background: string;
        primary: string;
        secondary: string;
        cardBg: string;
        text: string;
        textMuted: string;
        accent?: string;
    };
    fonts?: {
        heading: string;
        body: string;
    };
    radius?: {
        card: string;
        button: string;
    },
    drawerStyle?: {
        backgroundColor?: string;
    };
    buttons?: {
        fontFamily?: string;
        radius?: string;
        variants?: {
            primary?: { backgroundColor?: string; textColor?: string; borderColor?: string };
            secondary?: { backgroundColor?: string; textColor?: string; borderColor?: string };
            outline?: { backgroundColor?: string; textColor?: string; borderColor?: string };
            ghost?: { backgroundColor?: string; textColor?: string; borderColor?: string };
            destructive?: { backgroundColor?: string; textColor?: string; borderColor?: string };
        };
    };
};

export type ContentBlockType =
    | 'Hero' | 'TaskGroup' | 'Banner' | 'StatsRow' | 'Spacer' | 'Invite' | 'ReferralList' | 'Game' | 'Unlock' | 'ProjectHeader' | 'TabbedContent' | 'Feed' | 'DailyCheckIn' | 'VideoWatch' | 'StepProgress' | 'ExchangeList' | 'UnlockedCard'
    | 'AO_Hero' | 'AO_TaskGroup' | 'AO_DailyCheckIn' | 'AO_Unlock' | 'AO_Spacer' | 'AO_StatsRow' | 'AO_Invite' | 'AO_ReferralList' | 'AO_Game' | 'AO_UnlockedCard' | 'AO_ExchangeList' | 'AO_ActionButtons';

export interface ContentBlock {
    type: ContentBlockType;
    id: string;
    props: Record<string, any>;
    style?: Record<string, any>;
}

export type ProjectBlock = ContentBlock;

export interface NavTab {
    id: string;
    label: string;
    icon?: string; // Icon name from Lucide
    iconUrl?: string; // Custom icon URL
    activeIconUrl?: string; // Custom icon URL for active state
    path?: string; // Internal path suffix if needed
    isActive?: boolean;
}

export interface BottomNavConfig {
    customTabs: NavTab[];
    showPlatformMenu?: boolean;
}

export interface ProjectConfig {
    id: string;
    title: string;
    subtitle?: string;
    metadata?: {
        title?: string;
        description?: string;
        ogImage?: string;
    };
    logo?: string;
    projectIntro?: Record<string, any>;
    topNavMode?: 'light' | 'dark';
    theme: ProjectTheme;
    layout: ContentBlock[];
    layouts?: Record<string, ContentBlock[]>;
    bottomNav: BottomNavConfig;
}
