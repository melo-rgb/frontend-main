
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Coins, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { apiFetch } from '@/api/client';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogClose,
} from '@/components/ui/alert-dialog';

interface ExchangeItem {
    id: string;
    groupId?: string | number;
    title: string;
    value: string;
    image?: string;
    color?: string;
    claimDisabled?: boolean;
}

interface ExchangeListBlockProps {
    title?: string;
    items?: ExchangeItem[];
    claimDisabled?: boolean;
    defaultWalletAddress?: string;
}

export function ExchangeListBlock({ title, items = [], claimDisabled, defaultWalletAddress = '' }: ExchangeListBlockProps) {
    const { t } = useTranslation();
    const [claimStatusMap, setClaimStatusMap] = useState<Record<string, { status?: string; wallet?: string; loading?: boolean }>>({});
    const [claimDialogOpen, setClaimDialogOpen] = useState(false);
    const [claimingItem, setClaimingItem] = useState<ExchangeItem | null>(null);
    const [claimWalletInput, setClaimWalletInput] = useState('');
    const [claimSubmitting, setClaimSubmitting] = useState(false);
    const [claimError, setClaimError] = useState('');

    const loadClaimStatusForItem = async (item: ExchangeItem) => {
        if (!item.groupId) return;
        const key = String(item.id);
        setClaimStatusMap((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), loading: true } }));
        try {
            const res = await apiFetch<{ code?: string | number; data?: { status?: string; wallet?: string } | null }>(
                `/users/task-groups/groups/${item.groupId}/reward/claim`
            );
            const code = String(res?.code ?? '');
            if (code === '0') {
                setClaimStatusMap((prev) => ({
                    ...prev,
                    [key]: {
                        loading: false,
                        status: res?.data?.status || '',
                        wallet: res?.data?.wallet || '',
                    }
                }));
                return;
            }
            setClaimStatusMap((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), loading: false } }));
        } catch {
            setClaimStatusMap((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), loading: false } }));
        }
    };

    useEffect(() => {
        items.forEach((item) => {
            if (!item?.groupId) return;
            void loadClaimStatusForItem(item);
        });
    }, [items]);

    const handleClaim = (item: ExchangeItem) => {
        const key = String(item.id);
        const currentStatus = String(claimStatusMap[key]?.status || '').toUpperCase();
        if (claimDisabled || item.claimDisabled || currentStatus) return;
        setClaimingItem(item);
        setClaimWalletInput(defaultWalletAddress || '');
        setClaimError('');
        setClaimDialogOpen(true);
    };

    const handleClaimSubmit = async () => {
        if (!claimingItem?.groupId || claimSubmitting) return;
        const wallet = claimWalletInput.trim();
        if (!wallet) {
            setClaimError(t('Please enter wallet address', 'Please enter wallet address'));
            return;
        }
        setClaimSubmitting(true);
        setClaimError('');
        try {
            const res = await apiFetch<{ code?: string | number; message?: string; data?: { status?: string; wallet?: string } }>(
                `/users/task-groups/groups/${claimingItem.groupId}/reward/claim`,
                {
                    method: 'POST',
                    body: JSON.stringify({ wallet }),
                }
            );
            const code = String(res?.code ?? '');
            if (code !== '0') {
                if (code === '403021') {
                    setClaimError(
                        t('You need to complete {{message}} before claiming rewards.', {
                            message: String(res?.message || ''),
                        }),
                    );
                    return;
                }
                setClaimError(res?.message || t('Submit failed'));
                return;
            }
            const key = String(claimingItem.id);
            setClaimStatusMap((prev) => ({
                ...prev,
                [key]: {
                    loading: false,
                    status: res?.data?.status || 'PENDING',
                    wallet: res?.data?.wallet || wallet,
                }
            }));
            setClaimDialogOpen(false);
            setClaimingItem(null);
        } catch (err: any) {
            setClaimError(String(err?.message || t('Submit failed')));
        } finally {
            setClaimSubmitting(false);
        }
    };

    const getStatusLabel = (status?: string) => {
        const upper = String(status || '').toUpperCase();
        if (upper === 'PENDING') return t('awaiting_distribution');
        if (upper === 'APPROVED') return t('APPROVED', 'APPROVED');
        if (upper === 'REJECTED') return t('REJECTED', 'REJECTED');
        return upper;
    };

    return (
        <div className="w-full">
            {title && <h2 className="text-xl font-bold mb-4 px-6">{title}</h2>}
            <div className="flex flex-col gap-4 px-6">
                {items.map((item, idx) => {
                    const key = String(item.id);
                    const currentStatus = String(claimStatusMap[key]?.status || '').toUpperCase();
                    const statusLoading = Boolean(claimStatusMap[key]?.loading);
                    const isClaimed = Boolean(currentStatus);
                    const isItemDisabled = Boolean(claimDisabled || item.claimDisabled || isClaimed || statusLoading || claimSubmitting);
                    const buttonText = statusLoading
                        ? '...'
                        : isClaimed
                            ? getStatusLabel(currentStatus)
                            : 'Get it';

                    return (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-[#130f1f] rounded-3xl p-4 border border-white/5 hover:border-purple-500/30 transition-colors group"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-20 bg-[#1a1626] rounded-xl flex items-center justify-center shrink-0 border border-white/5 overflow-hidden relative">
                                    <div className={`absolute inset-0 opacity-20 ${item.color || 'bg-gray-500'}`} />
                                    {item.image ? (
                                        <img src={item.image} alt={item.title} className="w-full h-full object-contain" />
                                    ) : (
                                        <Coins className="w-6 h-6 text-white/40" />
                                    )}
                                </div>

                                <div className="flex-1">
                                    <h3 className="font-bold text-sm text-white mb-1">{item.title}</h3>
                                    <p className="text-xs text-yellow-500 font-bold mb-2">{item.value}</p>
                                    <Button
                                        onClick={() => handleClaim(item)}
                                        disabled={isItemDisabled}
                                        className={`
                                            font-bold rounded-full px-5 text-xs shadow-[0_4px_10px_rgba(139,92,246,0.3)] transition-all
                                            ${isClaimed
                                                ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20 shadow-none'
                                                : 'bg-[#8b5cf6] hover:bg-[#7c3aed] text-white'
                                            }
                                            ${isItemDisabled ? 'opacity-50 cursor-not-allowed hover:bg-[#8b5cf6]' : ''}
                                        `}
                                    >
                                        {buttonText}
                                        {!isClaimed && !statusLoading && <ArrowRight className="w-3.5 h-3.5 ml-1.5" />}
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            <AlertDialog open={claimDialogOpen} onOpenChange={setClaimDialogOpen}>
                <AlertDialogContent className="bg-[#1c1830] border border-white/10 text-white rounded-3xl max-w-sm">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold font-unbounded">{t('processing')}</AlertDialogTitle>
                        <AlertDialogDescription className="text-white/70 space-y-2">
                            <p>{t('Enter wallet address', 'Enter wallet address')}</p>
                            <input
                                value={claimWalletInput}
                                onChange={(e) => setClaimWalletInput(e.target.value)}
                                placeholder="0x..."
                                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none"
                            />
                            {claimError && (
                                <p className="text-xs text-red-300">{claimError}</p>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogClose
                            onClick={() => {
                                if (claimSubmitting) return;
                                setClaimDialogOpen(false);
                            }}
                            className="bg-white text-black hover:bg-gray-200 rounded-full font-bold h-9 px-4 inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                        >
                            {t('Cancel', 'Cancel')}
                        </AlertDialogClose>
                        <button
                            onClick={handleClaimSubmit}
                            disabled={claimSubmitting}
                            className="bg-[var(--pj-primary,#8b5cf6)] text-white hover:opacity-90 rounded-full font-bold h-9 px-4 inline-flex items-center justify-center transition-colors disabled:opacity-50"
                        >
                            {claimSubmitting ? t('Submitting') : t('Submit', 'Submit')}
                        </button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
