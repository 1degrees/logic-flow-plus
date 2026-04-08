import { SVG, Svg, Path } from '@svgdotjs/svg.js';

export type LinkNode = HTMLElement | [number, number];

export interface LinkLineOptions {
  color?: string;
  width?: number;
  dasharray?: string;
  animate?: boolean;
  animationDuration?: number;
  container?: HTMLElement;
  onClick?: (e: MouseEvent) => void;
  layoutDirection?: 'horizontal' | 'vertical' | 'auto';
}

export class LinkLine {
  private svg: Svg;
  private elements: LinkNode[] = [];
  private options: LinkLineOptions;
  private paths: any[] = [];
  private resizeObserver: ResizeObserver;
  private mutationObserver: MutationObserver;

  constructor(elements: LinkNode[], options: LinkLineOptions = {}) {
    this.elements = elements;
    this.options = {
      color: '#3b82f6',
      width: 2,
      dasharray: '',
      animate: false,
      animationDuration: 2000,
      container: document.body,
      layoutDirection: 'auto',
      ...options,
    };

    // Create SVG container
    this.svg = SVG().addTo(this.options.container!).size('100%', '100%');
    this.svg.css({
      position: 'absolute',
      top: '0',
      left: '0',
      'pointer-events': 'none',
      'z-index': '0',
      overflow: 'visible'
    });

    this.draw();

    // Re-draw on resize
    this.resizeObserver = new ResizeObserver(() => {
      this.draw();
    });

    // Re-draw on position change
    this.mutationObserver = new MutationObserver(() => {
      this.draw();
    });
    
    this.observeElements();

    if (this.options.container && this.options.container !== document.body) {
      this.resizeObserver.observe(this.options.container);
    }
    window.addEventListener('resize', this.handleResize);
  }

  private observeElements() {
    this.elements.forEach(el => {
      if (el instanceof HTMLElement) {
        this.resizeObserver.observe(el);
        this.mutationObserver.observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
      }
    });
  }

  private unobserveElements() {
    this.elements.forEach(el => {
      if (el instanceof HTMLElement) {
        this.resizeObserver.unobserve(el);
      }
    });
    this.mutationObserver.disconnect();
  }

  private handleResize = () => {
    this.draw();
  };

  public updateOptions(newOptions: Partial<LinkLineOptions>) {
    this.options = { ...this.options, ...newOptions };
    this.draw();
  }

  public updateElements(elements: LinkNode[]) {
    this.unobserveElements();
    this.elements = elements;
    this.observeElements();
    this.draw();
  }

  public draw() {
    // Clear existing paths
    this.paths.forEach(path => path.remove());
    this.paths = [];

    if (this.elements.length < 2) return;

    for (let i = 0; i < this.elements.length - 1; i++) {
      const el1 = this.elements[i];
      const el2 = this.elements[i + 1];

      if (!el1 || !el2) continue;

      const containerRect = this.options.container!.getBoundingClientRect();
      const scaleX = containerRect.width / this.options.container!.offsetWidth || 1;
      const scaleY = containerRect.height / this.options.container!.offsetHeight || 1;

      const getPoint = (node: LinkNode) => {
        if (Array.isArray(node)) {
          return { x: node[0], y: node[1] };
        } else {
          const rect = node.getBoundingClientRect();
          return {
            x: (rect.left - containerRect.left) / scaleX + (rect.width / scaleX) / 2,
            y: (rect.top - containerRect.top) / scaleY + (rect.height / scaleY) / 2,
          };
        }
      };

      const p1 = getPoint(el1);
      const p2 = getPoint(el2);

      const dx = Math.abs(p2.x - p1.x);
      const dy = Math.abs(p2.y - p1.y);

      let effectiveDirection = this.options.layoutDirection;
      if (effectiveDirection === 'auto') {
        effectiveDirection = dy > dx ? 'vertical' : 'horizontal';
      }

      // Create a curved path (Bezier)
      let pathString = '';
      if (effectiveDirection === 'vertical') {
        pathString = `M ${p1.x} ${p1.y} C ${p1.x} ${p1.y + dy / 2}, ${p2.x} ${p2.y - dy / 2}, ${p2.x} ${p2.y}`;
      } else {
        pathString = `M ${p1.x} ${p1.y} C ${p1.x + dx / 2} ${p1.y}, ${p2.x - dx / 2} ${p2.y}, ${p2.x} ${p2.y}`;
      }

      // Base line
      const basePath = this.svg.path(pathString).fill('none').stroke({
        color: this.options.color,
        width: this.options.width,
        dasharray: this.options.dasharray,
        linecap: 'round',
        opacity: this.options.animate ? 0.3 : 1
      });
      this.paths.push(basePath);

      let flyingPath: any = null;
      if (this.options.animate) {
        // Flying line effect
        const length = basePath.length();
        const dashLength = length / 4;
        const gapLength = length;
        
        flyingPath = this.svg.path(pathString).fill('none').stroke({
          color: this.options.color,
          width: this.options.width! + 1,
          linecap: 'round',
          dasharray: `${dashLength} ${gapLength}`,
          dashoffset: dashLength
        });
        
        flyingPath.animate(this.options.animationDuration).ease('-').attr({ 'stroke-dashoffset': -gapLength }).loop();
        this.paths.push(flyingPath);
      }

      if (this.options.onClick) {
        const interactionGroup = this.svg.group();
        interactionGroup.addClass('link-line-interaction');
        
        const hitPath = this.svg.path(pathString).fill('none').stroke({
          color: 'transparent',
          width: Math.max(this.options.width! * 4, 20),
          linecap: 'round'
        });
        hitPath.css({ 'pointer-events': 'stroke', cursor: 'pointer' });
        
        interactionGroup.add(hitPath);
        
        // Create close icon
        const closeIcon = this.svg.group();
        const length = basePath.length();
        const midPoint = basePath.node.getPointAtLength(length / 2);
        
        closeIcon.circle(16).center(midPoint.x, midPoint.y).fill('#ef4444').stroke({ color: '#ffffff', width: 2 });
        closeIcon.path(`M ${midPoint.x - 4} ${midPoint.y - 4} L ${midPoint.x + 4} ${midPoint.y + 4} M ${midPoint.x + 4} ${midPoint.y - 4} L ${midPoint.x - 4} ${midPoint.y + 4}`).stroke({ color: '#ffffff', width: 2, linecap: 'round' });
        closeIcon.css({ cursor: 'pointer', 'pointer-events': 'all' });
        closeIcon.hide();
        
        interactionGroup.add(closeIcon);
        
        interactionGroup.on('mouseenter', () => {
          basePath.stroke({ color: '#ef4444' }); // Red on hover
          closeIcon.show();
          if (flyingPath) {
            flyingPath.stroke({ color: '#ef4444' });
          }
        });
        
        interactionGroup.on('mouseleave', () => {
          basePath.stroke({ color: this.options.color });
          closeIcon.hide();
          if (flyingPath) {
            flyingPath.stroke({ color: this.options.color });
          }
        });
        
        closeIcon.on('click', (e: MouseEvent) => {
          e.stopPropagation();
          this.options.onClick?.(e);
        });
        
        this.paths.push(interactionGroup);
      }
    }
  }

  public destroy() {
    this.unobserveElements();
    if (this.options.container && this.options.container !== document.body) {
      this.resizeObserver.unobserve(this.options.container);
    }
    window.removeEventListener('resize', this.handleResize);
    this.svg.remove();
  }
}
