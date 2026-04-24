import { useEffect } from 'react';

const MONTSERRAT_ID = 'font-montserrat';
function loadMontserrat() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(MONTSERRAT_ID)) return;
    const link = document.createElement('link');
    link.id = MONTSERRAT_ID;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap';
    document.head.appendChild(link);
}

/**
 * Anome One — decorative background image layer + font loader.
 * Positioned absolutely behind all page content.
 */
export function AnomeOneBackground() {
    useEffect(() => { loadMontserrat(); }, []);

    return (
        <div className="absolute inset-x-0 top-0 bottom-0 z-0 pointer-events-none overflow-hidden flex justify-center">
            <img
                src="/projects-assets/anome/assets/hero-gradient-bg.png"
                alt=""
                className="w-[1404px] min-w-[1404px] h-auto object-contain object-top"
            />
        </div>
    );
}
