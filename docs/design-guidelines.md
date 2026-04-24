# Quest Frontend Design Guidelines

This document outlines the design system and aesthetic guidelines for the Quest Platform frontend, heavily inspired by "Fashion Magazine" layouts and "macOS 26" futuristic glassmorphism.

## 1. Design Philosophy

- **Aesthetic**: **"Tech-Fashion Editorial"**.
    - Combines the clean, layout-driven typography of high-fashion magazines (Vogue, Harper's Bazaar) with the futuristic, translucent interface of a next-gen operating system.
    - **Keywords**: Premium, Glass, Minimalist, Bold Typography, High Contrast.
- **Core Principles**:
    - **Content First**: Use negative space and strong typography to guide focus.
    - **Depth & Layering**: Extensive use of glassmorphism (`backdrop-blur`) to create depth without heavy drop shadows.
    - **Motion**: Subtle, fluid animations (blobs, waves) to make the interface feel "alive".

## 2. Typography

We use a carefully curated font pairing to achieve the "Tech-Fashion" look.

### Primary Display Font: **Unbounded**
- **Usage**: Headlines, Buttons, Navigation, Interactive Elements, Slogans.
- **Characteristics**: A distinctive open-source sans-serif font by NaN. It features geometric shapes and unique "cut" details (e.g., on 'g', 'r', 't') that give it a "Web3/Crypto" feel while maintaining editorial elegance.
- **Implementation**:
    - CSS Variable: `--font-unbounded`
    - Tailwind Class: `font-unbounded`
- **Example**:
    ```tsx
    <h1 className="font-unbounded font-black uppercase tracking-tighter">
      Welcome To Quest
    </h1>
    ```

### Accent / Logo Font: **Italiana**
- **Usage**: Brand Marks (Logo), delicate editorial accents.
- **Characteristics**: An elegant serif font inspired by Italian calligraphy. Used sparingly to provide contrast against the modern Unbounded font.
- **Implementation**:
    - CSS Variable: `--font-italiana`
    - Tailwind Class: `font-italiana`

### Body Font: **System / Sans** (Default)
- **Usage**: Long-form text, inputs, dense information.
- **Implementation**: Default styling (Inter/System).

## 3. Color System

The palette is intentionally **monochromatic and neutral** to allow content (and the colorful background blobs) to shine.

- **Values**: defined in `src/index.css` using CSS variables (e.g., `--background`, `--foreground`).
- **Modes**: Fully supports Light and Dark modes.
    - **Light Mode**: High brightness, `bg-white` bases.
    - **Dark Mode**: Deep blacks (`color-neutral-950`), `bg-black/xx` overlays.
- **Primary**: Neutral Black/White (`neutral-800` / `neutral-50`). We avoid strong brand colors (like distinct blues or reds) for UI frames to maintain the "luxury/premium" feel.

## 4. Visual Effects & Glassmorphism

This is the signature style of the application.

### Glass Containers
Used for Cards, Modals, and Dropdowns.
- **Formula**:
    - Background: Low opacity white/black (e.g., `bg-white/80` or `bg-white/30`).
    - Blur: Heavy blur (`backdrop-blur-md` to `backdrop-blur-3xl`).
    - Border: Thin, translucent border (`border-white/20` or `border-white/40`) to define edges.
    - Shadow: Soft, colored ambient shadow (`shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]`).

### Visual Hammer: Prismatic Crystals
The core visual motif is **"Irregular Prismatic Crystals"** dispersing full-spectrum light.
- **Concept**: Represents value, clarity, and the multifaceted nature of the platform.
- **Execution**:
    - **Asset**: High-fidelity 3D renders of chaotic/irregular diamond shards.
    - **Lighting**: "Caustics" and spectral dispersion (rainbow light) creating a dreamlike, ethereal atmosphere.
    - **Placement**: Background elements, usually positioned at the bottom or corners to frame the content without obstructing legibility.

### Buttons ("Ghost Glass")
Moving away from solid "primary" buttons to "ghost" style buttons that blend with the background.
- **Style**:
    - `bg-white/50` -> `hover:bg-white/80`.
    - `backdrop-blur-md`.
    - Uppercase text, wide tracking (`tracking-widest`).
    - `font-unbounded`.
    - `rounded-2xl` (Soft geometry).

## 5. Layout Patterns

- **"Editorial Block"**:
    - Centralized content column (max-width `420px`).
    - Large, capitalized headlines with tight leading (`leading-[1.1]`).
    - Generous vertical spacing (`space-y-6`).
- **"Fixed Corners"**:
    - Key navigation elements (Logo, Language Switcher, Theme Toggle) are pinned to the top-left and top-right corners with `fixed` positioning, similar to a heads-up display (HUD).

## 6. CSS Architecture

- **Tailwind CSS v4**: We use the latest Tailwind features.
- **Utility-First**: Most styling is done via utility classes in HTML.
- **`src/index.css`**: Contains:
    - `@theme` configurations (custom fonts, animations).
    - Design tokens (colors, radius).
    - Compatibility layers (`@layer utilities`, `@layer base`).

## 7. Component Reference (CossUI)

When building new features, always look for existing components in `src/components/ui/` first (Card, Button, Input, DropdownMenu, etc.). These components are pre-configured to match the design system.

---

# Quest 前端设计规范 (中文版)

本文档概述了 Quest 平台前端的设计系统和美学指南，灵感主要来源于 **“时尚杂志”** 布局和 **“macOS 26”** 未来主义毛玻璃风格。

## 1. 设计理念

- **审美核心**: **“科技时尚 (Tech-Fashion Editorial)”**。
    - 结合了高级时尚杂志（如 Vogue, Harper's Bazaar）的极简排版与下一代操作系统的未来感透明界面。
    - **关键词**: 高级感、玻璃质感、极简主义、大胆排版、高对比度。
- **核心原则**:
    - **内容至上**: 利用留白和强烈的字体排版来引导视觉焦点。
    - **深度与层级**: 广泛使用毛玻璃效果 (`backdrop-blur`) 来创造深度，避免使用厚重的投影。
    - **动态感**: 微妙流畅的动画（光斑、波浪），让界面充满生命力。

## 2. 字体排版 (Typography)

我们精心挑选了字体组合，以实现“科技时尚”的视觉效果。

### 主要显示字体: **Unbounded**
- **用途**: 大标题、按钮、导航栏、交互元素、Slogan。
- **特点**: NaN 设计的开源无衬线字体。具有几何形状和独特的“切角”细节（如 'g', 'r', 't'），既有“Web3/Crypto”的科技感，又保持了编辑设计的优雅。
- **代码实现**:
    - CSS 变量: `--font-unbounded`
    - Tailwind 类名: `font-unbounded`
- **示例**:
    ```tsx
    <h1 className="font-unbounded font-black uppercase tracking-tighter">
      Welcome To Quest
    </h1>
    ```

### 装饰/Logo 字体: **Italiana**
- **用途**: 品牌标识 (Logo), 精致的装饰性文本。
- **特点**: 优雅的衬线体，灵感来自意大利书法。仅少量使用，用于与现代感的 Unbounded 形成对比。
- **代码实现**:
    - CSS 变量: `--font-italiana`
    - Tailwind 类名: `font-italiana`

### 正文字体: **System / Sans** (默认)
- **用途**: 长段落文本、输入框、密集信息展示。
- **代码实现**: 默认系统字体 (Inter/System)。

## 3. 色彩系统

刻意采用 **单色中性 (Monochromatic Neutral)** 色调，让内容（以及多彩的动态背景）成为主角。

- **色值**: 在 `src/index.css` 中定义 CSS 变量 (如 `--background`, `--foreground`)。
- **模式**: 支持亮色和暗色模式。
    - **亮色模式**: 高亮度背景，`bg-white` 为主。
    - **暗色模式**: 深邃黑 (`color-neutral-950`)，叠加 `bg-black/xx` 层。
- **主色**: 中性黑/白 (`neutral-800` / `neutral-50`)。我们避免在 UI 框架使用强烈的品牌色（如鲜艳的红蓝），以保持“奢华/高级”质感。

## 4. 视觉特效与毛玻璃 (Glassmorphism)

这是应用最显著的签名风格。

### 玻璃容器 (Glass Containers)
用于卡片、弹窗和下拉菜单。
- **公式**:
    - 背景: 低透明度白/黑 (如 `bg-white/80` 或 `bg-white/30`)。
    - 模糊: 强模糊 (`backdrop-blur-md` 到 `backdrop-blur-3xl`)。
    - 边框: 极细的半透明边框 (`border-white/20` 或 `border-white/40`) 定义轮廓。
    - 阴影: 柔和的有色环境光阴影 (`shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]`)。

### 视觉锤：棱镜水晶 (Prismatic Crystals)
核心视觉母题是散发着全光谱光芒的**“不规则棱镜水晶”**。
- **概念**: 象征价值、澄澈以及平台的多面性。
- **执行**:
    - **素材**: 高保真的 3D 渲染图，表现混沌/不规则的钻石碎片。
    - **光效**: “焦散 (Caustics)” 和光谱色散 (Rainbow Light)，营造梦幻、空灵的氛围。
    - **布局**: 作为背景元素，通常置于底部或角落，在修饰画面的同时不干扰内容的易读性。

### 按钮 ("Ghost Glass")
摒弃实心色块的“主按钮”，转向这种融合背景的“幽灵玻璃”风格。
- **样式**:
    - `bg-white/50` -> `hover:bg-white/80`。
    - `backdrop-blur-md`。
    - 全大写文字，宽字间距 (`tracking-widest`)。
    - `font-unbounded`。
    - `rounded-2xl` (柔和的几何导角)。

## 5. 布局模式

- **"杂志版块 (Editorial Block)"**:
    - 中心化内容列 (最大宽度 `420px`)。
    - 巨大的全大写标题，紧凑的行高 (`leading-[1.1]`)。
    - 宽裕的垂直间距 (`space-y-6`)。
- **"固定边角 (Fixed Corners)"**:
    - 关键导航元素（Logo、语言切换、主题切换）固定在屏幕的左上角和右上角 (`fixed`)，类似抬头显示器 (HUD) 的布局。

## 6. CSS 架构

- **Tailwind CSS v4**: 使用最新特性。
- **Utility-First**: 绝大多数样式通过 HTML 中的 utility classes 完成。
- **`src/index.css`**: 包含:
    - `@theme` 配置 (字体、动画)。
    - 设计 Token (颜色、圆角)。
    - 兼容层 (`@layer utilities`, `@layer base`)。

## 7. 组件参考 (CossUI)

在构建新功能时，请务必先查看 `src/components/ui/` 中现有的组件 (Card, Button, Input, DropdownMenu 等)。这些组件已经预配置为符合本设计系统。
