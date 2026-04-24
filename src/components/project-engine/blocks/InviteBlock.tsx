import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { toastManager } from '@/components/ui/toast';
import { slugifyQuestName } from '@/lib/questSlug';
import { useTranslation } from 'react-i18next';

interface Props {
    title: string;
    description: string;
    referralCode: string;
    buttonText: string;
    onInvite?: string; // action id
    inviteName?: string;
    inviteGroupCode?: string | number;
}

export const InviteBlock: React.FC<Props> = ({ title, description, referralCode, buttonText, inviteName, inviteGroupCode }) => {
    const { t } = useTranslation();
    const hasReferralCode = Boolean(String(referralCode || '').trim());
    const displayReferralCode = hasReferralCode ? referralCode : '*****';
    const handleCopy = () => {
        if (!hasReferralCode) return;
        navigator.clipboard.writeText(referralCode);
        toastManager.add({ title: t("Success"), description: t("Referral code copied!") });
    };

    const handleInvite = async () => {
        if (typeof window === 'undefined') return;
        if (!hasReferralCode) {
            try {
                await navigator.clipboard.writeText(window.location.href);
                toastManager.add({ title: t("Success"), description: t("Invite link copied!") });
            } catch {
                toastManager.add({ title: t("Error"), description: t("Failed to copy invite link.") });
            }
            return;
        }
        const origin = window.location.origin;
        const safeName = slugifyQuestName(inviteName || '');
        const groupCode = inviteGroupCode ? String(inviteGroupCode) : '';
        const inviteCode = referralCode || '';
        if (!groupCode || !inviteCode) {
            toastManager.add({ title: t("Error"), description: t("Invite link is not available yet.") });
            return;
        }
        const slug = safeName ? `${safeName}-${groupCode}` : groupCode;
        const url = `${origin}/quest/${slug}?invitecode=${encodeURIComponent(inviteCode)}`;
        try {
            await navigator.clipboard.writeText(url);
            toastManager.add({ title: t("Success"), description: t("Invite link copied!") });
        } catch {
            toastManager.add({ title: t("Error"), description: t("Failed to copy invite link.") });
        }
    };

    return (
        <div className="px-6 mb-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative overflow-hidden rounded-[2rem] border border-[color:var(--pj-primary)]/25 bg-[var(--pj-card-bg)]"
            >
                {/* Neon Glow Borders */}
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--pj-primary)]/10 to-transparent pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-[var(--pj-primary)] shadow-[0_0_20px_rgba(91,108,255,0.45)]" />

                <div className="relative z-10 p-6 flex flex-col items-center text-center">
                    <h2 className="text-2xl font-black font-unbounded text-[var(--pj-text)] mb-2 tracking-tight">
                        {t(title)}
                    </h2>
                    <p className="text-sm text-[var(--pj-text-muted)] mb-6 font-medium">
                        {t(description)}
                    </p>

                    {/* Code Box */}
                    <div
                        onClick={handleCopy}
                        className="w-full flex items-center justify-between bg-[var(--pj-secondary)]/55 border border-[color:var(--pj-text-muted)]/25 rounded-xl px-4 py-3 mb-6 cursor-pointer hover:bg-[var(--pj-secondary)]/75 transition-colors group"
                    >
                        <span className="font-mono font-bold text-lg text-[var(--pj-text)] tracking-wider truncate max-w-[calc(100%-28px)]">
                            {displayReferralCode}
                        </span>
                        <Copy className="w-5 h-5 text-[var(--pj-primary)] group-hover:opacity-80 transition-colors" />
                    </div>

                    <Button
                        className="w-full h-12 rounded-xl bg-gradient-to-r from-[var(--pj-primary)] to-[#7f8dff] hover:opacity-95 text-white font-black font-unbounded tracking-wider shadow-[0_0_24px_rgba(91,108,255,0.35)] border-none text-sm transition-all hover:scale-[1.02]"
                        onClick={handleInvite}
                    >
                        {t(buttonText)}
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};
