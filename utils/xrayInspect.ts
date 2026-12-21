export interface BoxValues {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface InspectedElement {
  tagName: string;
  id: string;
  classPreview: string;
  componentName: string | null;
  componentFile: string | null;
  componentNote: string | null;
  rect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  margin: BoxValues;
  border: BoxValues;
  padding: BoxValues;
  typography: {
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    letterSpacing: string;
  };
  surface: {
    color: string;
    colorHex: string;
    backgroundColor: string;
    backgroundHex: string;
    borderRadius: string;
    display: string;
    position: string;
    zIndex: string;
    gap: string;
  };
}

export interface ViewportMetrics {
  width: number;
  height: number;
  breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  columns: number;
}

export function getViewportMetrics(): ViewportMetrics {
  const width = window.innerWidth;
  const height = window.innerHeight;

  if (width >= 1536) return { width, height, breakpoint: '2xl', columns: 12 };
  if (width >= 1280) return { width, height, breakpoint: 'xl', columns: 12 };
  if (width >= 1024) return { width, height, breakpoint: 'lg', columns: 12 };
  if (width >= 768) return { width, height, breakpoint: 'md', columns: 8 };
  if (width >= 640) return { width, height, breakpoint: 'sm', columns: 4 };
  return { width, height, breakpoint: 'xs', columns: 4 };
}

function parsePx(value: string): number {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 10) / 10 : 0;
}

export function rgbaToHex(rgb: string): string {
  if (!rgb || rgb === 'transparent') return 'transparent';
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return rgb;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (a === 0) return 'transparent';
  const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  return a < 1 ? `${hex} (${Math.round(a * 100)}%)` : hex;
}

function cleanFontFamily(raw: string): string {
  const first = raw.split(',')[0]?.trim().replace(/['"]/g, '') || 'sans-serif';
  return first;
}

export function isXRayUIElement(el: Element | null): boolean {
  if (!el) return true;
  return Boolean(el.closest('[data-xray-ui="true"]'));
}

export function inspectElement(el: Element): InspectedElement {
  const rect = el.getBoundingClientRect();
  const styles = window.getComputedStyle(el);
  const annotatedAncestor = el.closest('[data-xray-component]');

  const classString =
    typeof (el as HTMLElement).className === 'string'
      ? (el as HTMLElement).className.trim()
      : '';
  const classPreview = classString
    ? classString
        .split(/\s+/)
        .slice(0, 4)
        .join(' ')
    : '';

  return {
    tagName: el.tagName.toLowerCase(),
    id: (el as HTMLElement).id || '',
    classPreview,
    componentName: annotatedAncestor?.getAttribute('data-xray-component') || null,
    componentFile: annotatedAncestor?.getAttribute('data-xray-file') || null,
    componentNote: annotatedAncestor?.getAttribute('data-xray-note') || null,
    rect: {
      top: Math.round(rect.top),
      left: Math.round(rect.left),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    },
    margin: {
      top: parsePx(styles.marginTop),
      right: parsePx(styles.marginRight),
      bottom: parsePx(styles.marginBottom),
      left: parsePx(styles.marginLeft),
    },
    border: {
      top: parsePx(styles.borderTopWidth),
      right: parsePx(styles.borderRightWidth),
      bottom: parsePx(styles.borderBottomWidth),
      left: parsePx(styles.borderLeftWidth),
    },
    padding: {
      top: parsePx(styles.paddingTop),
      right: parsePx(styles.paddingRight),
      bottom: parsePx(styles.paddingBottom),
      left: parsePx(styles.paddingLeft),
    },
    typography: {
      fontFamily: cleanFontFamily(styles.fontFamily),
      fontSize: styles.fontSize,
      fontWeight: styles.fontWeight,
      lineHeight: styles.lineHeight,
      letterSpacing: styles.letterSpacing === 'normal' ? '0px' : styles.letterSpacing,
    },
    surface: {
      color: styles.color,
      colorHex: rgbaToHex(styles.color),
      backgroundColor: styles.backgroundColor,
      backgroundHex: rgbaToHex(styles.backgroundColor),
      borderRadius: styles.borderRadius,
      display: styles.display,
      position: styles.position,
      zIndex: styles.zIndex,
      gap: styles.gap === 'normal' ? '0px' : styles.gap,
    },
  };
}

export function buildCssSnippet(info: InspectedElement): string {
  const selector = info.componentName
    ? `/* ${info.componentName} (${info.tagName}) */`
    : info.id
      ? `#${info.id}`
      : info.tagName;

  const lines = [
    `${selector} {`,
    `  display: ${info.surface.display};`,
    `  width: ${info.rect.width}px;`,
    `  height: ${info.rect.height}px;`,
    `  padding: ${info.padding.top}px ${info.padding.right}px ${info.padding.bottom}px ${info.padding.left}px;`,
    `  margin: ${info.margin.top}px ${info.margin.right}px ${info.margin.bottom}px ${info.margin.left}px;`,
    `  font-family: "${info.typography.fontFamily}", sans-serif;`,
    `  font-size: ${info.typography.fontSize};`,
    `  font-weight: ${info.typography.fontWeight};`,
    `  line-height: ${info.typography.lineHeight};`,
    `  color: ${info.surface.colorHex};`,
  ];

  if (info.surface.backgroundHex !== 'transparent') {
    lines.push(`  background-color: ${info.surface.backgroundHex};`);
  }
  if (info.surface.borderRadius && info.surface.borderRadius !== '0px') {
    lines.push(`  border-radius: ${info.surface.borderRadius};`);
  }
  lines.push('}');
  return lines.join('\n');
}
