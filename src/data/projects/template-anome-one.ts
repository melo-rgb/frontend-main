import type { ProjectConfig } from '@/types/project-engine';
import anomeIntro from '@/data/project-intros/anome.json';

/**
 * Template Anome One — Dedicated template for anome-one quest v2
 * Access via: /quest/template-anome-one
 */
export const templateAnomeOneConfig: ProjectConfig = {
    id: 'template-anome-one',
    title: 'ANOME ONE',
    subtitle: 'Start Your Journey',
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
        fonts: {
            heading: 'Montserrat, sans-serif',
            body: 'Montserrat, sans-serif',
        },
        radius: {
            card: '1.5rem',
            button: '9999px',
        }
    },
    projectIntro: anomeIntro,
    layout: [
        {
            type: 'AO_Hero',
            id: 'hero-1',
            props: {
                subtitle: 'Beginner Reward',
                title: 'Congratulations',
                middleText: 'You Received',
                highlightText: '310',
                description: 'USD',
                showUnlockedPanel: true,
                unlockedBalance: '0',
                unlockedTotal: '310 USD',
                unlockedPercent: 0,
            }
        },
        {
            type: 'AO_DailyCheckIn',
            id: 'daily-tasks',
            props: {
                title: 'Start Here Today',
                titleIcon: '/projects-assets/anome/assets/taskgourp-icon-daily.svg',
                refreshHour: 0,
                tasks: [
                    { id: 'daily-checkin', title: 'Daily Check-in', reward: '', completed: true, iconUrl: '/projects-assets/anome/assets/task-icon-dailycheckin.png' },
                ]
            }
        },
        {
            type: 'AO_TaskGroup',
            id: 'group-departure',
            props: {
                title: 'Departure',
                titleIcon: '/projects-assets/anome/assets/taskgroup-icon-1.svg',
                groupImage: '/projects-assets/anome/assets/taskgroup-img-1.png',
                groupRewardDesc: '1 USD',
                showGroupRewardCard: true,
                collapsible: true,
                tasks: [
                    {
                        id: 'd1',
                        title: 'Check in for 1 day',
                        reward: '1/1',
                        iconType: 'checkin',
                        status: 'done'
                    },
                    {
                        id: 'd2',
                        title: 'Follow ANOME Official X',
                        reward: '@ANOME_Official',
                        iconType: 'twitter',
                        status: 'todo'
                    },
                    {
                        id: 'd3',
                        title: 'Open ANOME Website',
                        reward: 'ANOME.XYZ',
                        iconType: 'external',
                        status: 'todo'
                    },
                    {
                        id: 'd4',
                        title: 'Choose a Favorite ANOME Card',
                        reward: 'Upload card screenshot',
                        iconType: 'game',
                        status: 'todo'
                    },
                    {
                        id: 'd5',
                        title: 'Watch ANOME One Video',
                        reward: 'Learn about ANOME One',
                        iconType: 'video',
                        status: 'todo'
                    },
                    {
                        id: 'd6',
                        title: 'Did you understand video?',
                        reward: 'Help us improve',
                        iconType: 'external',
                        status: 'todo'
                    },
                    {
                        id: 'd7',
                        title: 'Summarize ANOME One',
                        reward: 'In 1 sentence',
                        iconType: 'external',
                        status: 'todo'
                    }
                ]
            }
        },
        {
            type: 'AO_TaskGroup',
            id: 'group-first-breakthrough',
            props: {
                title: 'First Breakthrough',
                titleIcon: '/projects-assets/anome/assets/taskgroup-icon-2.svg',
                groupImage: '/projects-assets/anome/assets/taskgroup-img-2.png',
                groupRewardDesc: '2 USD',
                showGroupRewardCard: true,
                collapsible: true,
                tasks: [
                    {
                        id: 'fb1',
                        title: 'Check in for 2 day',
                        reward: '2/2',
                        iconType: 'checkin',
                        status: 'locked'
                    },
                    {
                        id: 'fb2',
                        title: 'Join ANOME Discord community',
                        reward: 'Upload proof',
                        iconType: 'discord',
                        status: 'locked'
                    }
                ]
            }
        },
        {
            type: 'AO_TaskGroup',
            id: 'group-find-the-rhythm',
            props: {
                title: 'Find the Rhythm',
                titleIcon: '/projects-assets/anome/assets/taskgroup-icon-3.svg',
                groupImage: '/projects-assets/anome/assets/taskgroup-img-3.png',
                groupRewardDesc: '3 USD',
                showGroupRewardCard: true,
                collapsible: true,
                tasks: [
                    {
                        id: 'fr1',
                        title: 'Check in for 3 day',
                        reward: '2/3',
                        iconType: 'checkin',
                        status: 'locked'
                    },
                    {
                        id: 'fr2',
                        title: 'Retweet + Reply Target Post',
                        reward: 'ANOME One post',
                        iconType: 'twitter',
                        status: 'locked'
                    }
                ]
            }
        },
        {
            type: 'AO_Unlock',
            id: 'unlock-1',
            props: {
                title: 'Finish Find the Rhythm',
                targetAmount: '304 USD',
                message: 'to unlock more tasks and earn rewards',
                progress: 2,
                image: '/projects-assets/anome/assets/taskgroup-img-3.png'
            }
        },
        {
            type: 'AO_ActionButtons',
            id: 'action-buttons',
            props: {
                buttons: [
                    { label: 'Claim Rewards', action: 'claim', variant: 'primary' },
                    { label: 'Share', action: 'invite', variant: 'secondary' }
                ]
            }
        },
        {
            type: 'AO_Spacer',
            id: 'spacer-bottom',
            props: { height: 100 }
        }
    ],
    layouts: {
        'frens': [
            {
                type: 'AO_StatsRow',
                id: 'frens-stats',
                props: {
                    stats: [
                        { label: 'Wallet Balance', value: '250K', icon: 'wallet', iconUrl: '/projects-assets/anome/assets/frens-icon-validinvites.png' },
                        { label: 'Frens Joined', value: '12', icon: 'users', iconUrl: '/projects-assets/anome/assets/frens-icon-invitedfriends.png' },
                    ]
                }
            },
            {
                type: 'AO_Invite',
                id: 'frens-invite',
                props: {
                    title: 'Invite & Earn',
                    description: 'Get rewards for every fren who joins!',
                    referralCode: 'ALAN8888',
                    buttonText: 'Invite Friends'
                }
            },
            {
                type: 'AO_ReferralList',
                id: 'frens-list',
                props: {
                    title: 'Frens Rewards',
                    claimButtonText: 'CLAIM REWARDS',
                    friends: []
                }
            },
            {
                type: 'AO_Spacer',
                id: 'frens-spacer',
                props: { height: 100 }
            }
        ],
        'fun': [
            {
                type: 'AO_Game',
                id: 'game-memory',
                props: {
                    gameId: 'memory-matrix'
                }
            },
            {
                type: 'AO_Spacer',
                id: 'fun-spacer',
                props: { height: 100 }
            }
        ],
        'claim': [
            {
                type: 'AO_UnlockedCard',
                id: 'claim-unlocked',
                props: {
                    title: 'Unlocked',
                    balance: '0',
                    progress: 0,
                }
            },
            {
                type: 'AO_ActionButtons',
                id: 'claim-action',
                props: {
                    buttons: [
                        { label: 'Do tasks to unlock rewards', action: 'home', variant: 'secondary' }
                    ]
                }
            },
            {
                type: 'AO_ExchangeList',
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
        ]
    },
    bottomNav: {
        customTabs: [
            { id: 'home', label: 'Home', icon: 'Home', iconUrl: '/projects-assets/anome/assets/bottomtab-icon-1.svg', activeIconUrl: '/projects-assets/anome/assets/bottomtab-icon-1-selected.svg' },
            { id: 'fun', label: 'Fun', icon: 'Sparkles', iconUrl: '/projects-assets/anome/assets/bottomtab-icon-2.svg', activeIconUrl: '/projects-assets/anome/assets/bottomtab-icon-2-selected.svg' },
            { id: 'frens', label: 'Frens', icon: 'Users', iconUrl: '/projects-assets/anome/assets/bottomtab-icon-3.svg', activeIconUrl: '/projects-assets/anome/assets/bottomtab-icon-3-selected.svg' },
        ]
    }
};
