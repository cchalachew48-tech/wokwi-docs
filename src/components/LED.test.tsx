import React from 'react';
import { render } from '@testing-library/react';
import { LED } from './LED';

describe('LED component', () => {
  test('renders an SVG element', () => {
    const { container } = render(<LED />);
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('width')).toBe('32');
  });

  test('applies custom style prop', () => {
    const style = { marginRight: '10px' };
    const { container } = render(<LED style={style} />);
    const svg = container.querySelector('svg');
    expect(svg.style.marginRight).toBe('10px');
  });

  test('uses the color prop to fill the LED body', () => {
    const { container } = render(<LED color="blue" />);
    const paths = container.querySelectorAll('path');
    const coloredPath = Array.from(paths).find(
      (p) => p.getAttribute('fill') === 'blue' && p.getAttribute('opacity') === '0.65'
    );
    expect(coloredPath).toBeTruthy();
  });

  test('defaults to red color', () => {
    const { container } = render(<LED />);
    const paths = container.querySelectorAll('path');
    const coloredPath = Array.from(paths).find(
      (p) => p.getAttribute('fill') === 'red' && p.getAttribute('opacity') === '0.65'
    );
    expect(coloredPath).toBeTruthy();
  });

  test('does not render light circles when brightness is 0 (default)', () => {
    const { container } = render(<LED />);
    const lightGroup = container.querySelector('.light');
    expect(lightGroup).toBeNull();
  });

  test('renders light circles when brightness > 0', () => {
    const { container } = render(<LED brightness={0.5} />);
    const lightGroup = container.querySelector('.light');
    expect(lightGroup).toBeTruthy();
    const circles = lightGroup.querySelectorAll('circle');
    expect(circles.length).toBe(3);
  });

  test('uses correct light color for known colors', () => {
    const { container } = render(<LED color="green" brightness={1} />);
    const lightGroup = container.querySelector('.light');
    const firstCircle = lightGroup.querySelector('circle');
    expect(firstCircle.getAttribute('fill')).toBe('#80ff80');
  });

  test('uses white as fallback light color for unknown colors', () => {
    const { container } = render(<LED color="cyan" brightness={1} />);
    const lightGroup = container.querySelector('.light');
    const firstCircle = lightGroup.querySelector('circle');
    expect(firstCircle.getAttribute('fill')).toBe('white');
  });

  test('calculates correct opacity from brightness', () => {
    const { container } = render(<LED color="red" brightness={1} />);
    const lightGroup = container.querySelector('.light');
    const firstCircle = lightGroup.querySelector('circle');
    // opacity = 0.3 + 1 * 0.7 = 1
    expect(firstCircle.getAttribute('opacity')).toBe('1');
  });

  test('calculates partial opacity from brightness', () => {
    const { container } = render(<LED color="red" brightness={0.5} />);
    const lightGroup = container.querySelector('.light');
    const firstCircle = lightGroup.querySelector('circle');
    // opacity = 0.3 + 0.5 * 0.7 = 0.65
    expect(parseFloat(firstCircle.getAttribute('opacity'))).toBeCloseTo(0.65);
  });

  test('renders light for all known color mappings', () => {
    const knownColors = {
      red: '#ff8080',
      green: '#80ff80',
      blue: '#8080ff',
      yellow: '#ffff80',
      orange: '#ffcf80',
      purple: 'pink',
      white: '#ffffff',
    };

    for (const [color, expectedLight] of Object.entries(knownColors)) {
      const { container } = render(<LED color={color} brightness={1} />);
      const lightGroup = container.querySelector('.light');
      const firstCircle = lightGroup.querySelector('circle');
      expect(firstCircle.getAttribute('fill')).toBe(expectedLight);
    }
  });
});
