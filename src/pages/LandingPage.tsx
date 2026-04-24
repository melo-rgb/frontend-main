import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { TopNav } from '@/components/dashboard/TopNav';
import { HeroSection } from '@/components/dashboard/HeroSection';

export function LandingPage() {
    const { t } = useTranslation();

    return (
        <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/30">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <AnimatedBackground backgroundImage="/dashboard-bg.jpeg" enableScrollRotation={false} imageScale={1.26} imageY={0} />
            </div>

            <Helmet>
                <title>{t('landing_title')}</title>
            </Helmet>

            <TopNav hideLogin />

            <HeroSection
                overline={t('landing_overline')}
                headingLine1={t('landing_heading_1')}
                headingLine2={t('landing_heading_2')}
                subtitle={t('landing_subtitle')}
                buttonText={t('Talk to a Growth Advisor')}
                onButtonClick={() => window.open('https://tally.so/r/dWxGBr', '_blank')}
                showScrollIndicator={false}
                contentMaxWidth="max-w-[680px]"
            />
        </div>
    );
}
