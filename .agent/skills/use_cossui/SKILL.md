---
name: use_cossui
description: Workflow for identifying and implementing CossUI components during UI development.
---

# Use CossUI Skill

This skill guides you through the process of selecting and implementing UI components using the CossUI library.

## Workflow

1.  **Identify Component Needs**:
    - When you are about to build a UI feature (e.g., a form, dashboard widget, navigation), break it down into atomic components (e.g., Button, Input, Card).

2.  **Check Availability**:
    - Consult `docs/cossui_reference.md` (or `docs/cossui.txt` provided by the user) to see if the required component exists in the CossUI library.
    - **Rule**: ALWAYS prefer using an existing CossUI component over building a custom one from scratch.

3.  **Implementation Strategy**:
    - **Step 3a**: If the component code is NOT yet in `src/components/ui/`:
        - Since we do not have direct access to the `coss.com` source, you must:
            - **Option A**: Search the web for "cossui [component] implementation" if possible.
            - **Option B**: Check if the user has provided the code in a previous artifact or message.
            - **Option C (Fallback)**: Implement the component yourself following the **CossUI Philosophy**:
                - Use **Radix UI** or **Base UI** primitives where applicable (for accessibility).
                - Style with **Tailwind CSS**.
                - Place the file in `src/components/ui/[component-name].tsx`.
                - Ensure it mimics the "Shadcn/CossUI" API style (using `cn` for class merging, `forwardRef`, etc.).
    - **Step 3b**: If the component ALREADY exists in `src/components/ui/`:
        - Import and use it directly.

4.  **Component Standards**:
    - All components must export a standard interface.
    - Use `forwardRef`.
    - Support `className` prop override via `cn()`.
    - Use `lucide-react` for icons if needed.

## Example

**Task**: Build a login form.

1.  **Needs**: Card, Input, Button, Label.
2.  **Check**: All exist in CossUI reference.
3.  **Action**:
    - Check `src/components/ui/card.tsx` -> Exists.
    - Check `src/components/ui/button.tsx` -> Exists.
    - Check `src/components/ui/input.tsx` -> Missing.
    - **Implement Input**: Create `src/components/ui/input.tsx` using standard Tailwind styling.
    - Check `src/components/ui/label.tsx` -> Missing.
    - **Implement Label**: Create `src/components/ui/label.tsx` using `@radix-ui/react-label` (or simple label).
