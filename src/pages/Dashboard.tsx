
import { Helmet } from 'react-helmet-async';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { TopNav } from '@/components/dashboard/TopNav';
import { ActivityBanner } from '@/components/dashboard/ActivityBanner';
import { MyPointsCard } from '@/components/dashboard/MyPointsCard';
import { RecommendedTasks } from '@/components/dashboard/RecommendedTasks';
import { SpinWinSection } from '@/components/dashboard/SpinWinSection';
import { ReferralSection } from '@/components/dashboard/ReferralSection';
import { ChampionshipSection } from '@/components/dashboard/ChampionshipSection';
import { FeedsSection } from '@/components/dashboard/FeedsSection';
import { Footer } from '@/components/dashboard/Footer';
import { BottomTabBar } from '@/components/dashboard/BottomTabBar';

export function Dashboard() {
    return (
        <div className="relative min-h-screen pb-32 overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
            {/* Global Animated Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <AnimatedBackground backgroundImage="/dashboard-bg.jpeg" enableScrollRotation={true} />
            </div>

            <Helmet>
                <title>Level Up - Connect with brilliant projects for easy rewards</title>
            </Helmet>

            <TopNav />

            {/* Main Scrollable Content */}
            <main className="relative z-10 w-full max-w-[480px] mx-auto min-h-screen bg-transparent">
                <ActivityBanner />
                <MyPointsCard />
                <RecommendedTasks />
                <SpinWinSection />
                <ReferralSection />
                <ChampionshipSection />
                <FeedsSection />
                <Footer />
            </main>

            <BottomTabBar />
        </div>
    );
}
