import { createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { BasicLayout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import Login from './pages/Login';
import { GamesHub } from './pages/GamesHub';
import { GamePlayer } from './pages/GamePlayer';

// Create a root route
const rootRoute = createRootRoute({
    component: BasicLayout,
});



// Landing page at root path
const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: LandingPage,
});

// Dashboard (home) route
const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/home',
    component: Dashboard,
});

// Login route uses basic layout (no header)
const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/login',
    component: Login,
});

import { Tasks } from './pages/Tasks';
import { Profile } from './pages/Profile';
import { EmailVerify } from './pages/EmailVerify';

// ... (existing helper routes)

// Tasks route
const tasksRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/tasks',
    component: Tasks,
});

import { ProjectRenderer } from './components/project-engine/ProjectRenderer';

import { ClaimRewards } from './pages/quest/ClaimRewards';
import { TaskDetail } from './pages/TaskDetail';
import { TaskGroupDetail } from './pages/TaskGroupDetail';

const questRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/quest/$code',
    component: ProjectRenderer,
    validateSearch: (search: Record<string, unknown>) => {
        return {
            tab: (search.tab as string) || undefined,
        };
    },
});

const questTemplateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/quest/template-2/$groupId',
    component: ProjectRenderer,
    validateSearch: (search: Record<string, unknown>) => {
        return {
            tab: (search.tab as string) || undefined,
        };
    },
});

import { ProjectDetail } from './pages/ProjectDetail';

const projectRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/project/$projectId',
    component: ProjectDetail,
});

const claimRewardsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/quest/$code/claim',
    component: ClaimRewards,
});

const claimTemplateRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/quest/template-2/$groupId/claim',
    component: ClaimRewards,
});

const profileRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/profile',
    component: Profile,
});

const taskRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/task',
    component: TaskDetail,
});

const taskGroupRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/taskgroup',
    component: TaskGroupDetail,
});

const emailVerifyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/auth/email/verify',
    component: EmailVerify,
});

import { Notifications } from './pages/Notifications';

const notificationsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/notifications',
    component: Notifications,
});

const gamesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/games',
    component: GamesHub,
});

const gamePlayerRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/games/$gameId',
    component: GamePlayer,
});

const routeTree = rootRoute.addChildren([
    indexRoute,
    homeRoute,
    loginRoute,
    tasksRoute,
    profileRoute,
    questRoute,
    questTemplateRoute,
    projectRoute,
    claimRewardsRoute,
    claimTemplateRoute,
    taskRoute,
    taskGroupRoute,
    emailVerifyRoute,
    notificationsRoute,
    gamesRoute,
    gamePlayerRoute,
]);

// Create the router
export const router = createRouter({ routeTree });

// Register the router for type safety
declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}
