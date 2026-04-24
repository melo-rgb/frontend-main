import { Helmet } from 'react-helmet-async';
import { Outlet, Link } from '@tanstack/react-router';
import { ModeToggle } from './mode-toggle';
import { LanguageSwitcher } from './language-switcher';
import { useTranslation } from 'react-i18next';

export function BasicLayout() {
    const { t } = useTranslation();
    return (
        <>
            <Helmet>
                <title>Level Up</title>
                <meta name="description" content={t('meta_description')} />
                <meta name="theme-color" content="#000000" />
            </Helmet>
            <div className="min-h-screen font-sans antialiased text-foreground">
                <Outlet />
            </div>
        </>
    );
}

export function AppLayout() {
    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-14 items-center justify-between">
                    <div className="mr-4 flex">
                        <Link to="/home" className="mr-6 flex items-center space-x-2">
                            <span className="font-bold sm:inline-block">Quest</span>
                        </Link>
                    </div>
                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <ModeToggle />
                    </div>
                </div>
            </header>
            <main className="flex-1">
                <Outlet />
            </main>
        </>
    );
}
