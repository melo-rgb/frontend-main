import { ShieldCheck, Mail, Twitter } from 'lucide-react'

export function Footer() {
    return (
        <footer className="w-full px-8 py-12 mt-8 mb-24 border-t border-white/10 flex flex-col items-center justify-center gap-6">
            <div className="flex items-center gap-2 mb-2">
                <img src="/logo.svg" alt="LevelUp" className="h-6 w-auto grayscale opacity-70" />
                <span className="font-unbounded font-black text-sm text-neutral-500 uppercase tracking-widest">
                    LevelUp
                </span>
            </div>

            <p className="text-[10px] text-neutral-500 font-medium text-center max-w-[280px] leading-relaxed">
                Connect with brilliant projects, earn points, and unlock exclusive rewards in our thriving ecosystem.
            </p>

            <div className="flex items-center gap-4 text-neutral-500 mt-2">
                <a href="https://twitter.com/LevelUp" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                    <Twitter className="w-4 h-4" />
                </a>
                <a href="mailto:support@levelup.com" className="hover:text-white transition-colors">
                    <Mail className="w-4 h-4" />
                </a>
                <a href="/privacy" className="hover:text-white transition-colors">
                    <ShieldCheck className="w-4 h-4" />
                </a>
            </div>

            <p className="text-[9px] text-neutral-600 mt-4 uppercase tracking-[0.2em]">
                © {new Date().getFullYear()} LEVELUP. ALL RIGHTS RESERVED.
            </p>
        </footer>
    )
}
