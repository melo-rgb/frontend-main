import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetPanel,
} from '@/components/ui/sheet';

type LegalType = 'terms' | 'privacy';

interface LegalSection {
  heading: string;
  body: string;
}

interface LegalContent {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
}

interface LegalSheetProps {
  type: LegalType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LegalSheet({ type, open, onOpenChange }: LegalSheetProps) {
  const content = type === 'terms' ? TERMS_CONTENT : PRIVACY_CONTENT;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className="rounded-t-[20px] max-h-[85vh]">
        <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted mb-2 mt-3" />
        <SheetHeader>
          <SheetTitle className="text-center">{content.title}</SheetTitle>
          <SheetDescription className="text-center">{content.lastUpdated}</SheetDescription>
        </SheetHeader>
        <SheetPanel>
          <div className="space-y-6 pb-8">
            {content.sections.map((section, i) => (
              <div key={i}>
                <h3 className="font-semibold text-sm mb-2">{section.heading}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{section.body}</p>
              </div>
            ))}
          </div>
        </SheetPanel>
      </SheetContent>
    </Sheet>
  );
}

const TERMS_CONTENT: LegalContent = {
  title: 'Terms of Service',
  lastUpdated: 'Last updated: March 2026',
  sections: [
    {
      heading: '1. About Level Up',
      body: 'Level Up is a quest and task platform that connects users with projects. Project owners create quests, define tasks, and distribute rewards through the platform.',
    },
    {
      heading: '2. Platform Role',
      body: 'Level Up provides the infrastructure for quest creation and participation. All quest content, task requirements, and rewards are planned, defined, and distributed solely by project owners. Level Up does not create, endorse, or guarantee any quest content or rewards.',
    },
    {
      heading: '3. Disclaimer of Liability',
      body: 'Level Up is not responsible for the accuracy, legality, or quality of any task content, reward fulfillment, or project representations made by project owners. Participation in quests is at your own discretion and risk.',
    },
    {
      heading: '4. User Conduct',
      body: 'You agree to use the platform in good faith, not to engage in fraudulent activity, and to comply with all applicable laws. Accounts found violating these terms may be suspended or terminated.',
    },
    {
      heading: '5. Modifications',
      body: 'We reserve the right to modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the updated terms.',
    },
  ],
};

const PRIVACY_CONTENT: LegalContent = {
  title: 'Privacy Policy',
  lastUpdated: 'Last updated: March 2026',
  sections: [
    {
      heading: '1. Information We Collect',
      body: 'We collect information you provide during account registration through third-party OAuth providers (Google, X). This may include your display name, email address, and profile picture.',
    },
    {
      heading: '2. How We Use Your Information',
      body: 'Your information is used to create and manage your account, display your profile within the platform, track quest participation and reward distribution, and improve the platform experience.',
    },
    {
      heading: '3. Third-Party Services',
      body: 'Quest content and rewards are managed by project owners, who may operate their own services with separate privacy practices. Level Up is not responsible for the privacy practices of project owners or third-party services linked within quests.',
    },
    {
      heading: '4. Data Security',
      body: 'We implement reasonable security measures to protect your personal information. However, no method of electronic transmission or storage is completely secure.',
    },
    {
      heading: '5. Contact',
      body: 'If you have questions about this Privacy Policy, please contact us at support@levelup.land.',
    },
  ],
};
