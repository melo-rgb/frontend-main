# Product Requirement Document (PRD): Dashboard Home Page

## 1. Overview
The Dashboard is the core landing page after user login. It serves as the central hub for users to view their status, access tasks, participate in games, and view social feeds. The design aims for a "Mobile App" feel with high interactivity and "Tech-Fashion" aesthetics.

## 2. User Flow
1. User logs in (or clicks any login button to mock login).
2. User is redirected to `/dashboard`.
3. User sees the Dashboard Home Page.

## 3. UI/UX Layout (Mobile First)

The page is divided into vertical sections from top to bottom.

### 3.1 Top Navigation (Fixed/Sticky)
- **Left**: Product Logo (Icon only or Icon+Text, style "Unbounded").
- **Right**:
    - **User Avatar**: Circular, clickable (prompts profile/settings).
    - **Notification Bell**: Icon with red dot if unread.
    - **Sidebar Menu Trigger**: Hamburger or specific icon to open side drawer.

### 3.2 Activity Banner
- **Content**: Recommended Tasks or Featured Events.
- **Style**: Horizontal swiper/carousel or single prominent banner.
- **Visuals**: High-quality 3D/Glass images.

### 3.3 My Point (Score Card)
- **Overview**: Display current User Points (large typography).
- **Action**: "Check-in" button (Daily reward).
- **Visual**: Glassmorphism card, showing "Level" or "Rank" briefly.

### 3.4 Recommended Tasks
- **List Items**:
    - Anome One Task
    - Levelup Task Platform Task
- **Interaction**: "Go" button to start task.

### 3.5 Spin & Win
- **Type**: Mini-game entry.
- **Visual**: Wheel or Lottery icon.
- **Label**: "Try your luck".

### 3.6 Referral
- **Content**: Invite friends to earn.
- **Action**: Copy link or specific "Invite" CTA.

### 3.7 Monthly Championship
- **Content**: Leaderboard snippet or current rank.
- **Visual**: Trophy/Rank icon.

### 3.8 Feeds
- **Source**: External platforms (X, Facebook, Tiktok).
- **Content**: Project updates, news.
- **Layout**: Masonry or vertical list.

### 3.9 Bottom Fixed Tab Bar (iOS 26 Style)
- **Style**: Floating glass bar, not full width black bar.
- **Structure**:
    - **Left Group**: [Home] [Tasks] [Games]
    - **Right Group**: [Earn/Treasure] (Button with "Treasure Chest" or "Earn" icon)
        - **Interaction**: Clicking opens a pop-up menu (Popover/Drawer) with options:
            - **Feed** (Content to Earn)
            - **AIChat** (Chat to Earn)
- **Separation**: Visually distinct groups or a split pill design.

## 4. Technical Requirements
- **Framework**: React + Tailwind CSS.
- **Components**: Reuse `src/components/ui` where possible.
- **Responsive**: Mobile-optimized, but functions on desktop (centered "Editorial Block" max-width 420px).
- **Navigation**: Client-side routing.
- **Mock Data**: Use static data for initial development (Feeds, Tasks, Points).

## 5. Design System Integration
- **Fonts**: `Unbounded` for headings, `System/Inter` for body.
- **Colors**: Standard neutral palette, glassmorphism (`backdrop-blur`).
- **Icons**: Lucide React or Custom SVGs.
