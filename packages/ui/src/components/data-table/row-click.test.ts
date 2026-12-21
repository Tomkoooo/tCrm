import { describe, expect, it } from 'vitest';
import { isInteractiveTarget, isNewTabClick, isRowActivationKey } from './row-click';

function el(html: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host;
}

describe('isInteractiveTarget', () => {
  it('ignores clicks on controls and elements inside them', () => {
    const host = el(
      '<a href="/x"><span id="a">x</span></a><button><b id="b">y</b></button><input id="i"/><div data-row-ignore><i id="d"></i></div><label><span id="l"></span></label>'
    );
    for (const id of ['a', 'b', 'i', 'd', 'l'])
      expect(isInteractiveTarget(host.querySelector(`#${id}`))).toBe(true);
  });

  it('lets plain cell content open the row', () => {
    const host = el('<td><span id="s">text</span></td>');
    expect(isInteractiveTarget(host.querySelector('#s'))).toBe(false);
    expect(isInteractiveTarget(null)).toBe(false);
  });
});

describe('row keys and modifiers', () => {
  it('activates on Enter and Space only', () => {
    expect(isRowActivationKey('Enter')).toBe(true);
    expect(isRowActivationKey(' ')).toBe(true);
    expect(isRowActivationKey('a')).toBe(false);
    expect(isRowActivationKey('Tab')).toBe(false);
  });

  it('detects new-tab clicks', () => {
    expect(isNewTabClick({ ctrlKey: true, metaKey: false, button: 0 })).toBe(true);
    expect(isNewTabClick({ ctrlKey: false, metaKey: true, button: 0 })).toBe(true);
    expect(isNewTabClick({ ctrlKey: false, metaKey: false, button: 1 })).toBe(true);
    expect(isNewTabClick({ ctrlKey: false, metaKey: false, button: 0 })).toBe(false);
  });
});
