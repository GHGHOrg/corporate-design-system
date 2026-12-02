# Corporate Design System

The Corporate Design System is the shared look of our apps: one set of colors, fonts, icons, sizes and building blocks, so every app looks and behaves like part of the same family.

This page is for anyone who applies the system to an app, whether a new one or an existing one. You don't need to read code to use it. The detail sits in [spec/spec.md](spec/spec.md), which this page points to throughout.

## What the system gives you

| Part | What it is | Details |
| --- | --- | --- |
| Colors | Navy, with gold for the main action. A light theme and a dark theme, each complete. The app follows the phone's light or dark setting. | [spec 4.2](spec/spec.md#42-color-roles) |
| Fonts | Asap for text and figures, Asap Condensed for small, dense parts. Both come with the system. | [spec 4.3](spec/spec.md#43-type), [spec 6](spec/spec.md#6-fonts) |
| Shape and spacing | One corner rounding for cards and buttons, and tight spacing so more fits on a screen. | [spec 4.4](spec/spec.md#44-shape-spacing-and-sizes) |
| Icons | Line icons from Lucide, a free icon set. | [spec 5](spec/spec.md#5-icons) |
| Components | The building blocks: buttons, fields, checkboxes, rows, cards, dialogs, menus, the bottom bar, charts. | [spec 7](spec/spec.md#7-components) |

To see the components, open [catalog/component-catalog.html](catalog/component-catalog.html) in a web browser. It shows each component in both themes. It is a working drawing, so where it differs from the spec, the spec is right.

## Rules every app follows

The spec gives the full list ([spec 3](spec/spec.md#3-system-rules)). In short:

1. **Use the system's colors only.** Don't take colors from the phone's wallpaper, and don't add your own.
2. **Never rely on color alone.** A sign, a word or an icon always goes with it, so people who can't tell colors apart still get the meaning.
3. **Green and red mean gain and loss, nothing else.** Errors are bronze, never red.
4. **One main action per screen** gets the gold button. Every other action is a plain outline or text button.
5. **Text must be easy to read** in both themes. The system's color pairs were chosen and checked for this.
6. **Everything people tap is big enough for a finger**, however small it looks.
7. **Text grows with the phone's font size setting.** Nothing gets cut off; the screen scrolls instead.
8. **Use the system's fonts**, never the phone's own.
9. **Dialogs and menus open inside the app's window**, over a shaded background.
10. **Anything that can't be used yet looks faded the same way everywhere**, and a short note says why.

## What each app decides for itself

The system doesn't decide these, so each app records its own choices:

- **The wording.** The system gives no text. Each app writes its own labels, messages and titles.
- **The bottom bar style:** text only, icons with text, or icons only ([spec 7.7](spec/spec.md#77-navigation)).
- **Extra icons** beyond the ones the components need, picked from Lucide.
- **Number and date formats**, and the screens themselves.

## Applying it to an app

1. **Pick a version.** Each release has a version number, such as v1.0.1. The app uses one version and keeps it until it chooses to move up (see [Versions](#versions)).
2. **Hand the developers the token files.** These hold every color, size and font setting as exact values ([spec 4.1](spec/spec.md#41-files-and-format)). The developers turn them into the app's theme.
3. **Include the fonts and icons, with their licences** (see [Licences](#licences)).
4. **Build screens from the components** in [spec 7](spec/spec.md#7-components), and make the app's own choices listed above.
5. **Check on a real phone**, in both themes and at the largest font size. In particular, check that the large figure on a summary card and the narrow fields still fit ([spec 9](spec/spec.md#9-open-design-points), point 5).

## Where things are

| Folder or file | What's in it |
| --- | --- |
| [spec/spec.md](spec/spec.md) | The full description: every rule, color role, text style and component. |
| [tokens/](tokens/) | The exact values. This is the source of truth: if anything else disagrees, these files win. |
| [icons/](icons/) | The icons, their licence, and a list of which icon is used for what. |
| [fonts/](fonts/) | The font files and their licence. |
| [catalog/](catalog/) | The component drawing. |
| [decisions.md](decisions.md) | Why each choice was made, numbered D-01 onward. The spec cites these numbers. |

## Versions

A new version is released only through this repository. The version number tells you what changed:

| Change | Example | What it means for an app moving up to it |
| --- | --- | --- |
| Last number (v1.0.**1**) | Wording in this page, the spec or the drawing | Nothing changes in the app. |
| Middle number (v1.**1**.0) | A color or size changed, or something new added | The app's look may change. Check the screens. |
| First number (v**2**.0.0) | Something removed or renamed | The developers have work to do before the app builds again. |

An app sees a change only when it moves up to the new version.

## Licences

The fonts and icons are free to use, but their licence notices must ship with every app, for example on its About screen:

- Asap and Asap Condensed: SIL Open Font License 1.1 ([fonts/OFL-asap.txt](fonts/OFL-asap.txt)).
- Lucide icons: ISC, plus MIT for the icons that came from Feather ([icons/LICENSE-lucide](icons/LICENSE-lucide)).

## Asking for a change

If the system doesn't cover something your app needs, such as a new component, an icon or a color, ask for a change here rather than working around it in the app. Things still undecided are listed in [spec 9](spec/spec.md#9-open-design-points).
