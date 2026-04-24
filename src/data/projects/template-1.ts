import type { ProjectConfig } from '@/types/project-engine';

/**
 * Template 1 — Based on the Anome One Odyssey quest layout
 * Access via: /quest/template-1
 */
export const template1Config: ProjectConfig = {
    id: 'template-1',
    title: 'Anome One Odyssey',
    subtitle: 'Season One',
    logo: '/projects-assets/anome/logo.svg',
    topNavMode: 'light',
    theme: {
        mode: 'light',
        colors: {
            background: '#f6f8fc',
            primary: '#5b6cff',
            secondary: '#e9edff',
            cardBg: '#ffffff',
            text: '#111827',
            textMuted: '#6b7280',
            accent: '#f59e0b',
        },
        radius: {
            card: '1.5rem',
            button: '9999px',
        }
    },
    layout: [
        {
            type: 'Hero',
            id: 'hero-1',
            props: {
                subtitle: 'Welcome Bonus',
                title: 'Congratulations!',
                middleText: 'You Received',
                highlightText: '1,000,000',
                description: 'VND',
                buttons: [
                    { label: 'Claim Rewards', action: 'claim', variant: 'primary' },
                    { label: 'Invite Friends', action: 'invite', variant: 'secondary' }
                ]
            }
        },
        {
            type: 'TaskGroup',
            id: 'group-start',
            props: {
                title: 'Start to earn',
                tasks: [
                    {
                        id: 't1',
                        title: 'Play a round of Destiny',
                        reward: '+10,000 VND',
                        iconType: 'game',
                        status: 'todo'
                    },
                    {
                        id: 's1',
                        title: 'Follow ANOME on X',
                        reward: '+20,000 VND',
                        iconType: 'twitter',
                        status: 'todo'
                    }
                ]
            }
        },
        {
            type: 'TaskGroup',
            id: 'group-star',
            props: {
                title: 'Anome Star',
                tasks: [
                    {
                        id: 's1-rep',
                        title: 'Reach Level 10',
                        reward: 'Exclusive Medal',
                        iconType: 'game',
                        status: 'locked'
                    }
                ]
            }
        },
        {
            type: 'TaskGroup',
            id: 'group-expert',
            props: {
                title: 'New Expert',
                tasks: [
                    {
                        id: 'e1',
                        title: 'Win 3 Battles',
                        reward: '+50,000 VND',
                        iconType: 'game',
                        status: 'todo'
                    },
                    {
                        id: 'e2',
                        title: 'Join Discord',
                        reward: '+20,000 VND',
                        iconType: 'discord',
                        status: 'todo'
                    }
                ]
            }
        },

        {
            type: 'Unlock',
            id: 'unlock-1',
            props: {
                targetAmount: '100,000 VND',
                message: 'to open more exclusive tasks',
                progress: 20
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
                        { label: 'Wallet Balance', value: '250K', icon: 'wallet' },
                        { label: 'Frens Joined', value: '12', icon: 'users' },
                    ]
                }
            },
            {
                type: 'Invite',
                id: 'frens-invite',
                props: {
                    title: 'Invite & Earn',
                    description: 'Get 50,000 VND for every fren who joins!',
                    referralCode: 'ALAN8888',
                    buttonText: 'Invite Friends'
                }
            },
            {
                type: 'ReferralList',
                id: 'frens-list',
                props: {
                    title: 'Frens Rewards',
                    claimButtonText: 'CLAIM REWARDS',
                    friends: [
                        { id: 'f1', name: 'Alex W.', joinTime: 'Joined 2 mins ago', reward: '+100 VND' },
                        { id: 'f2', name: 'Sarah J.', joinTime: 'Joined 2 mins ago', reward: '+100 VND' },
                        { id: 'f3', name: '6 Frens Bonus', joinTime: 'Unlocked', reward: '+1,000 VND', isBonus: true },
                    ]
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
        ]
    },
    bottomNav: {
        customTabs: [
            { id: 'home', label: 'Home', icon: 'Home' },
            { id: 'fun', label: 'Fun', icon: 'Sparkles' },
            { id: 'frens', label: 'Frens', icon: 'Users' },
        ]
    }
};
