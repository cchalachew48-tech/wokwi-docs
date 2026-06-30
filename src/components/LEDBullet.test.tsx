import React from 'react';
import { render, fireEvent, act } from '@testing-library/react';
import { LEDBullet } from './LEDBullet';

describe('LEDBullet component', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders the title and children', () => {
    const { getByText } = render(
      <LEDBullet title="Test Title" color="red">
        <span>Child content</span>
      </LEDBullet>
    );
    expect(getByText('Test Title.')).toBeTruthy();
    expect(getByText('Child content')).toBeTruthy();
  });

  test('renders an LED with the specified color', () => {
    const { container } = render(
      <LEDBullet title="Title" color="green">
        Content
      </LEDBullet>
    );
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    const coloredPath = Array.from(container.querySelectorAll('path')).find(
      (p) => p.getAttribute('fill') === 'green' && p.getAttribute('opacity') === '0.65'
    );
    expect(coloredPath).toBeTruthy();
  });

  test('LED starts with brightness 0 (off)', () => {
    const { container } = render(
      <LEDBullet title="Title" color="red">
        Content
      </LEDBullet>
    );
    const lightGroup = container.querySelector('.light');
    expect(lightGroup).toBeNull();
  });

  test('LED brightness increases on mouseOver', () => {
    const { container } = render(
      <LEDBullet title="Title" color="red">
        Content
      </LEDBullet>
    );

    const bullet = container.querySelector('.led-bullet');
    fireEvent.mouseOver(bullet);

    // Advance timers to allow brightness animation steps
    for (let i = 0; i < 25; i++) {
      act(() => {
        jest.advanceTimersByTime(10);
      });
    }

    const lightGroup = container.querySelector('.light');
    expect(lightGroup).toBeTruthy();
  });

  test('LED brightness decreases on mouseOut after mouseOver', () => {
    const { container } = render(
      <LEDBullet title="Title" color="red">
        Content
      </LEDBullet>
    );

    const bullet = container.querySelector('.led-bullet');

    // Hover to turn on
    fireEvent.mouseOver(bullet);
    for (let i = 0; i < 25; i++) {
      act(() => {
        jest.advanceTimersByTime(10);
      });
    }
    expect(container.querySelector('.light')).toBeTruthy();

    // Mouse out to turn off
    fireEvent.mouseOut(bullet);
    for (let i = 0; i < 25; i++) {
      act(() => {
        jest.advanceTimersByTime(10);
      });
    }

    const lightGroup = container.querySelector('.light');
    expect(lightGroup).toBeNull();
  });

  test('wraps content in a paragraph with led-bullet class', () => {
    const { container } = render(
      <LEDBullet title="Title" color="red">
        Content
      </LEDBullet>
    );
    const paragraph = container.querySelector('p.led-bullet');
    expect(paragraph).toBeTruthy();
  });

  test('renders title inside an h3 tag', () => {
    const { container } = render(
      <LEDBullet title="My Title" color="blue">
        Content
      </LEDBullet>
    );
    const h3 = container.querySelector('h3');
    expect(h3).toBeTruthy();
    expect(h3.textContent).toBe('My Title.');
    expect(h3.style.display).toBe('inline');
  });
});
