import type { ProjectConfig } from '@/types/project-engine';

/**
 * Template 2 — Task-based Quest: Complete missions to earn 3 USDT + 35U NFT Cards
 * Access via: /quest/template-2
 */
export const template2Config: ProjectConfig = {
    id: 'template-2',
    title: 'Anome One Odyssey',
    subtitle: 'Season One',
    logo: '/projects-assets/anome/logo.svg',
    topNavMode: 'dark',
    theme: {
        mode: 'dark',
        colors: {
            background: '#05010d',
            primary: '#a74bf9',
            secondary: '#1e1b2e',
            cardBg: '#130f1f',
            text: '#ffffff',
            textMuted: '#9ca3af',
            accent: '#fbbf24',
        },
        radius: {
            card: '1.5rem',
            button: '9999px',
        },
        drawerStyle: {
            backgroundColor: '#1c1830'
        },
        buttons: {
            radius: '9999px',
            variants: {
                primary: { backgroundColor: '#a74bf9', textColor: '#ffffff' },
                secondary: { backgroundColor: '#ffffff', textColor: '#000000' },
                outline: { backgroundColor: 'transparent', textColor: '#ffffff', borderColor: 'rgba(255,255,255,0.1)' },
            }
        }
    },
    layout: [
        // ── Hero with Unlocked Panel ──
        {
            type: 'Hero',
            id: 'hero-1',
            props: {
                subtitle: 'Welcome Bonus',
                title: 'Congratulations!',
                middleText: 'You Received',
                highlightText: '3 USDT',
                description: '+ ANOME Starter Pack (35 USDT)',
                showUnlockedPanel: true,
                unlockedBalance: '2',
                unlockedTotal: '6',
                unlockedPercent: 33.33,
                buttons: [
                    { label: 'Claim Rewards', action: 'claim', variant: 'primary' },
                    { label: 'Invite Friends', action: 'invite', variant: 'secondary' },
                ]
            }
        },

        // ── Daily Tasks (container card) ──
        {
            type: 'DailyCheckIn',
            id: 'daily-tasks',
            props: {
                title: 'Daily Tasks',
                refreshHour: 0,
                tasks: [
                    { id: 'daily-checkin', title: 'Daily Check-In', reward: '' },
                ]
            }
        },

        // ── Missions ──
        {
            type: 'TaskGroup',
            id: 'group-missions',
            props: {
                title: 'Missions',
                tasks: [
                    {
                        id: 'mission-1',
                        title: 'Follow Anome on X (Twitter)',
                        reward: '@anome',
                        iconType: 'twitter',
                        status: 'todo',
                    },
                    {
                        id: 'mission-2',
                        title: 'Join Telegram Community',
                        reward: '@anome_dao',
                        iconType: 'telegram',
                        status: 'todo',
                    },
                    {
                        id: 'mission-3',
                        title: 'Watch Anome Introduction Video',
                        reward: '',
                        iconType: 'video',
                        taskType: 'V',
                        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                        status: 'todo',
                    },
                    {
                        id: 'mission-4',
                        title: 'Claim Anome Starter Pack',
                        reward: '35 USDT NFT Cards',
                        iconType: 'gift',
                        status: 'todo',
                    },
                    {
                        id: 'mission-5',
                        title: 'Check in for 5 days',
                        reward: '1/5',
                        iconType: 'checkin',
                        status: 'locked',
                    },
                    {
                        id: 'mission-6',
                        title: 'Invite 3 friends to join',
                        reward: 'Friends must claim Starter Pack',
                        iconType: 'invite',
                        status: 'locked',
                    },
                ]
            }
        },

        // ── Closing text ──
        {
            type: 'Hero',
            id: 'closing-text',
            props: {
                title: '',
                description: 'Your journey starts now.',
            }
        },

        {
            type: 'Spacer',
            id: 'spacer-bottom',
            props: { height: 100 }
        }
    ],
    layouts: {
        'frens': [
            {
                type: 'StatsRow',
                id: 'frens-stats',
                props: {
                    stats: [
                        { label: 'valid_invites', value: '0', icon: 'check-circle' },
                        { label: 'Invited Friends', value: '0', icon: 'users' },
                    ]
                }
            },
            {
                type: 'Invite',
                id: 'frens-invite',
                props: {
                    title: 'Invite & Earn',
                    description: 'Invite your friends to join the quest together!',
                    referralCode: 'YOUR-CODE',
                    buttonText: 'Invite Friends'
                }
            },
            {
                type: 'ReferralList',
                id: 'frens-list',
                props: {
                    title: 'Frens List',
                    friends: [],
                    hideRewards: true
                }
            },
            {
                type: 'Spacer',
                id: 'frens-spacer',
                props: { height: 100 }
            }
        ],
        'fun': [
            {
                type: 'Game',
                id: 'game-memory',
                props: {
                    gameId: 'memory-matrix'
                }
            },
            {
                type: 'Spacer',
                id: 'fun-spacer',
                props: { height: 100 }
            }
        ],
        'claim': [
            {
                type: 'UnlockedCard',
                id: 'claim-unlocked',
                props: {
                    title: 'Unlocked',
                    balance: '2',
                    total: '6',
                    progress: 33.33
                }
            },
            {
                type: 'ExchangeList',
                id: 'claim-list',
                props: {
                    title: 'Rewards',
                    items: [
                        {
                            id: 'item-1',
                            title: 'ANOME Limited Card',
                            value: '3 USDT',
                            image: '',
                            color: 'bg-purple-500'
                        }
                    ]
                }
            }
        ],
    },
    bottomNav: {
        showPlatformMenu: false,
        customTabs: [
            { id: 'home', label: 'Home', icon: 'Home' },
            { id: 'fun', label: 'Fun', icon: 'Sparkles' },
            { id: 'frens', label: 'Frens', icon: 'Users' },
        ]
    }
};
