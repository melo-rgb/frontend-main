import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useEffect, useState } from 'react'
import {
  User,
  HelpCircle,
  Handshake,
  Menu,
  Globe,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTheme } from '@/components/theme-provider'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  XIcon,
  DiscordIcon,
  TelegramIcon,
} from '@/components/icons/SocialIcons'
import {
  apiFetch,
  getAuthToken,
  getUserAvatar,
  getUserNickname,
  removeAuthToken,
  setUserAvatar,
  setUserNickname,
} from '@/api/client'
import { useNavigate } from '@tanstack/react-router'

type SidebarProps = {
  trigger?: React.ReactElement
  hideLanguageSwitcher?: boolean
}

export function Sidebar({ trigger, hideLanguageSwitcher = false }: SidebarProps) {
  const { i18n, t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [userAvatar, setAvatar] = useState<string | null>(getUserAvatar())
  const [nickname, setNickname] = useState<string>(getUserNickname() || 'Guest')
  const [userId, setUserId] = useState<string>('-')

  const menuItems = [
    { icon: User, label: 'Profile', href: '/profile' },
    {
      icon: HelpCircle,
      label: 'Support',
      href: 'https://tally.so/r/A7LREl',
      external: true,
    },
    {
      icon: Handshake,
      label: 'Business',
      href: 'https://tally.so/r/dWxGBr',
      external: true,
    },
  ]

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'zh-TW', label: '繁體中文' },
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'ja', label: '日本語' },
    { code: 'id', label: 'Indonesian' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
  ]

  useEffect(() => {
    const token = getAuthToken()
    if (!token) return

    let cancelled = false
    apiFetch<{
      data?: {
        id?: string | number
        uid?: string | number
        nickname?: string
        avatarUrl?: string
      }
    }>('/users/me')
      .then((res) => {
        if (cancelled) return
        const data = res?.data || {}
        if (data.avatarUrl) {
          setUserAvatar(data.avatarUrl)
          setAvatar(data.avatarUrl)
        }
        if (data.nickname) {
          setUserNickname(data.nickname)
          setNickname(data.nickname)
        }
        const uidValue = data.uid ?? data.id
        if (uidValue !== undefined && uidValue !== null) {
          setUserId(String(uidValue))
        }
      })
      .catch(() => {
        // keep fallback values
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {trigger ? (
        <SheetTrigger render={trigger} />
      ) : (
        <SheetTrigger
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'icon' }),
            'shrink-0 text-foreground/80 hover:bg-white/10 transition-colors',
          )}
        >
          <Menu className="w-6 h-6" />
        </SheetTrigger>
      )}
      <SheetContent
        side="right"
        className="w-screen max-w-none inset-0 m-0 h-full bg-white/80 dark:bg-zinc-700/90 backdrop-blur-3xl border-none p-0 flex flex-col z-[100] text-foreground"
      >
        {/* Header: User Info */}
        <div className="p-8 pb-6 flex flex-col items-center gap-4 pt-16">
          <Avatar className="w-24 h-24 border-4 border-white shadow-2xl">
            {userAvatar ? (
              <AvatarImage src={userAvatar} />
            ) : (
              <AvatarImage src="https://github.com/shadcn.png" />
            )}
            <AvatarFallback>G</AvatarFallback>
          </Avatar>
          <div className="text-center text-foreground">
            <h3 className="text-2xl font-black font-unbounded tracking-tighter">
              {nickname}
            </h3>
            <p className="text-sm text-muted-foreground font-mono mt-1">
              UID: {userId}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-3">
            {menuItems.map((item, index) => (
              <Button
                key={index}
                variant="default"
                className="w-full justify-start gap-4 h-14 text-sm font-bold font-unbounded tracking-wide bg-white text-black hover:bg-white/90 dark:bg-white/90 transition-all rounded-2xl shadow-sm border border-black/5"
                onClick={() => {
                  if (item.external) {
                    window.open(item.href, '_blank')
                  } else {
                    navigate({ to: item.href })
                    setOpen(false)
                  }
                }}
              >
                <item.icon className="w-5 h-5 text-black" />
                    {t(item.label)}
              </Button>
            ))}
            <div className="pt-4 flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-6 text-xs font-bold font-unbounded tracking-wide text-muted-foreground hover:text-red-500 bg-black/5 dark:bg-white/20 dark:text-white/80 hover:bg-red-500/10 transition-all rounded-full"
                onClick={() => {
                  removeAuthToken()
                  localStorage.removeItem('refreshToken')
                  localStorage.removeItem('avatarUrl')
                  localStorage.removeItem('avatar')
                  localStorage.removeItem('userAvatar')
                  localStorage.removeItem('nickname')
                  localStorage.removeItem('userName')
                  localStorage.removeItem('username')
                  setAvatar(null)
                  setNickname('Guest')
                  setUserId('-')
                  setOpen(false)
                  window.location.href = '/'
                }}
              >
                <LogOut className="w-3.5 h-3.5 mr-2" />
                {t('Logout')}
              </Button>
            </div>
          </div>
        </div>

        {/* Separator Line */}
        <div className="px-6">
          <Separator className="bg-black/10 dark:bg-white/10" />
        </div>

        {/* Footer Controls */}
        <div className="p-6 space-y-6">
          {/* Settings Row */}
          <div className="flex items-center justify-between gap-4">
            {/* Language Switcher */}
            {!hideLanguageSwitcher ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1 justify-between h-12 bg-white text-black hover:bg-white/90 border border-black/5 rounded-xl font-bold font-unbounded shadow-sm"
                  >
                    <span className="flex items-center gap-3">
                      <Globe className="w-4 h-4" />
                      {i18n.language?.toUpperCase() || 'EN'}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="w-[140px] max-h-[200px] overflow-auto bg-white border border-black/5 text-black rounded-xl shadow-xl"
                >
                  {languages.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => i18n.changeLanguage(lang.code)}
                      className="focus:bg-black/5 focus:text-black font-medium cursor-pointer"
                    >
                      {lang.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex-1" />
            )}

            {/* Theme Toggle */}
            <Button
              variant="default"
              size="icon"
              className="h-12 w-12 bg-white text-black hover:bg-white/90 border border-black/5 rounded-xl shadow-sm opacity-30 pointer-events-none"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>

          {/* Social Icons */}
          <div className="flex items-center justify-center gap-6">
            <a
              href="https://x.com/Level_Up_DAO"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-white/50 dark:bg-white/80 text-black hover:bg-black/5 transition-colors border border-black/5"
            >
              <XIcon className="w-4 h-4 fill-current" />
            </a>
            <a
              href="https://discord.gg/35RpYtTNuV"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-white/50 dark:bg-white/80 text-black hover:bg-black/5 transition-colors border border-black/5"
            >
              <DiscordIcon className="w-4 h-4 fill-current" />
            </a>
            <a
              href="https://t.me/AnomeVN"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full bg-white/50 dark:bg-white/80 text-black hover:bg-black/5 transition-colors border border-black/5"
            >
              <TelegramIcon className="w-4 h-4 fill-current" />
            </a>
          </div>

          <div className="text-center">
            <p className="text-[10px] text-muted-foreground/40 font-unbounded uppercase tracking-widest">
              v0.6.2
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
