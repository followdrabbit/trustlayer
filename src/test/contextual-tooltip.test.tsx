import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ContextualTooltip, ContextualTooltipWrapper } from '@/components/ui/contextual-tooltip';

describe('ContextualTooltip', () => {
  describe('Rendering', () => {
    it('should render the info icon by default', () => {
      const { container } = render(<ContextualTooltip content="Test tooltip content" />);
      
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute('aria-label', 'Mais informações');
    });

    it('should render the SVG icon', () => {
      const { container } = render(<ContextualTooltip content="Test tooltip content" />);
      
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveClass('lucide-info');
    });

    it('should render with custom children instead of default icon', () => {
      const { container } = render(
        <ContextualTooltip content="Test tooltip content">
          <span data-testid="custom-trigger">Custom Trigger</span>
        </ContextualTooltip>
      );
      
      const customTrigger = container.querySelector('[data-testid="custom-trigger"]');
      expect(customTrigger).toBeInTheDocument();
      expect(customTrigger?.textContent).toBe('Custom Trigger');
    });

    it('should apply custom className to the trigger button', () => {
      const { container } = render(
        <ContextualTooltip content="Test content" className="custom-class" />
      );
      
      const button = container.querySelector('button');
      expect(button).toHaveClass('custom-class');
    });

    it('should apply custom iconClassName to the icon', () => {
      const { container } = render(
        <ContextualTooltip content="Test content" iconClassName="custom-icon-class" />
      );
      
      const icon = container.querySelector('svg');
      expect(icon).toHaveClass('custom-icon-class');
    });
  });

  describe('Accessibility', () => {
    it('should have accessible aria-label', () => {
      const { container } = render(<ContextualTooltip content="Helpful information" />);
      
      const button = container.querySelector('button');
      expect(button).toHaveAttribute('aria-label', 'Mais informações');
    });

    it('should have cursor-help class for accessibility hint', () => {
      const { container } = render(<ContextualTooltip content="Test content" />);
      
      const button = container.querySelector('button');
      expect(button).toHaveClass('cursor-help');
    });

    it('should have button type="button"', () => {
      const { container } = render(<ContextualTooltip content="Test content" />);
      
      const button = container.querySelector('button');
      expect(button).toHaveAttribute('type', 'button');
    });
  });

  describe('Styling', () => {
    it('should have correct base classes for hover states', () => {
      const { container } = render(<ContextualTooltip content="Test content" />);
      
      const button = container.querySelector('button');
      expect(button).toHaveClass('inline-flex');
      expect(button).toHaveClass('items-center');
      expect(button).toHaveClass('justify-center');
      expect(button).toHaveClass('rounded-full');
    });

    it('should have correct icon size classes', () => {
      const { container } = render(<ContextualTooltip content="Test content" />);
      
      const icon = container.querySelector('svg');
      expect(icon).toHaveClass('h-3.5');
      expect(icon).toHaveClass('w-3.5');
    });
  });
});

describe('ContextualTooltipWrapper', () => {
  describe('Rendering', () => {
    it('should render children correctly', () => {
      const { container } = render(
        <ContextualTooltipWrapper content="Tooltip content">
          <span data-testid="wrapped-content">Wrapped Content</span>
        </ContextualTooltipWrapper>
      );
      
      const wrappedContent = container.querySelector('[data-testid="wrapped-content"]');
      expect(wrappedContent).toBeInTheDocument();
      expect(wrappedContent?.textContent).toBe('Wrapped Content');
    });

    it('should wrap children in a span with cursor-help', () => {
      const { container } = render(
        <ContextualTooltipWrapper content="Tooltip content">
          <button>Click me</button>
        </ContextualTooltipWrapper>
      );
      
      const wrapper = container.querySelector('span.cursor-help');
      expect(wrapper).toBeInTheDocument();
    });

    it('should apply custom className to wrapper', () => {
      const { container } = render(
        <ContextualTooltipWrapper content="Tooltip content" className="custom-wrapper-class">
          <span>Content</span>
        </ContextualTooltipWrapper>
      );
      
      const wrapper = container.querySelector('span.cursor-help');
      expect(wrapper).toHaveClass('custom-wrapper-class');
    });
  });

  describe('Complex Children', () => {
    it('should handle multiple nested children', () => {
      const { container } = render(
        <ContextualTooltipWrapper content="Tooltip content">
          <div>
            <span data-testid="nested-1">Nested 1</span>
            <span data-testid="nested-2">Nested 2</span>
          </div>
        </ContextualTooltipWrapper>
      );
      
      expect(container.querySelector('[data-testid="nested-1"]')).toBeInTheDocument();
      expect(container.querySelector('[data-testid="nested-2"]')).toBeInTheDocument();
    });

    it('should handle interactive elements as children', () => {
      const { container } = render(
        <ContextualTooltipWrapper content="Button help">
          <button type="button">Interactive Button</button>
        </ContextualTooltipWrapper>
      );
      
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button?.textContent).toBe('Interactive Button');
    });

    it('should preserve child element attributes', () => {
      const { container } = render(
        <ContextualTooltipWrapper content="Help text">
          <input type="text" placeholder="Enter text" disabled />
        </ContextualTooltipWrapper>
      );
      
      const input = container.querySelector('input');
      expect(input).toHaveAttribute('type', 'text');
      expect(input).toHaveAttribute('placeholder', 'Enter text');
      expect(input).toBeDisabled();
    });
  });
});

describe('Component Integration', () => {
  it('ContextualTooltip should work with i18n translated content', () => {
    const translatedContent = 'Conteúdo traduzido em português';
    
    const { container } = render(<ContextualTooltip content={translatedContent} />);
    
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
  });

  it('ContextualTooltip should handle empty content gracefully', () => {
    const { container } = render(<ContextualTooltip content="" />);
    
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
  });

  it('ContextualTooltip should handle long content', () => {
    const longContent = 'A'.repeat(500);
    
    const { container } = render(<ContextualTooltip content={longContent} />);
    
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
  });

  it('ContextualTooltipWrapper should work with different side props', () => {
    const sides: Array<'top' | 'right' | 'bottom' | 'left'> = ['top', 'right', 'bottom', 'left'];
    
    sides.forEach((side) => {
      const { container, unmount } = render(
        <ContextualTooltipWrapper content="Test content" side={side}>
          <span>Test</span>
        </ContextualTooltipWrapper>
      );
      
      expect(container.querySelector('span.cursor-help')).toBeInTheDocument();
      unmount();
    });
  });

  it('ContextualTooltip should work with different side props', () => {
    const sides: Array<'top' | 'right' | 'bottom' | 'left'> = ['top', 'right', 'bottom', 'left'];
    
    sides.forEach((side) => {
      const { container, unmount } = render(
        <ContextualTooltip content="Test content" side={side} />
      );
      
      expect(container.querySelector('button')).toBeInTheDocument();
      unmount();
    });
  });
});
