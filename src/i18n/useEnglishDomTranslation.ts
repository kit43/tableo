import { useLayoutEffect } from 'react';
import { EN_TRANSLATIONS } from './en';
import { EN_OVERRIDES } from './en.overrides';

const DICTIONARY: Record<string, string> = {
  ...EN_TRANSLATIONS,
  ...EN_OVERRIDES,
};

const ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'] as const;

const textOriginals = new WeakMap<Text, string>();
const lastTranslated = new WeakMap<Text, string>();
const attributeOriginals = new WeakMap<Element, Map<string, string>>();
const translatedTexts = new Set<Text>();
const translatedElements = new Set<Element>();

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();

export const translateText = (value: string): string | null => {
  const normalized = normalize(value);
  if (!normalized) return null;
  return DICTIONARY[normalized] ?? null;
};

const translateTextNode = (node: Text) => {
  const value = node.nodeValue ?? '';
  if (!normalize(value)) return;
  if (lastTranslated.get(node) === value) return;

  const translated = translateText(value);
  textOriginals.set(node, value);

  if (!translated) {
    lastTranslated.delete(node);
    return;
  }

  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.match(/\s*$/)?.[0] ?? '';
  const nextValue = `${leading}${translated}${trailing}`;

  if (nextValue !== value) {
    node.nodeValue = nextValue;
    lastTranslated.set(node, nextValue);
    translatedTexts.add(node);
  }
};

const translateAttributes = (element: Element) => {
  for (const attribute of ATTRIBUTES) {
    const value = element.getAttribute(attribute);
    if (!value) continue;

    const translated = translateText(value);
    if (!translated || translated === value) continue;

    let originals = attributeOriginals.get(element);
    if (!originals) {
      originals = new Map();
      attributeOriginals.set(element, originals);
    }
    if (!originals.has(attribute)) {
      originals.set(attribute, value);
    }

    element.setAttribute(attribute, translated);
    translatedElements.add(element);
  }
};

const translateSubtree = (root: Node) => {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text);
    return;
  }

  if (root.nodeType !== Node.ELEMENT_NODE) return;

  const element = root as Element;
  translateAttributes(element);

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;
      if (parent?.closest('script, style, noscript')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node: Node | null = walker.nextNode();
  while (node) {
    translateTextNode(node as Text);
    node = walker.nextNode();
  }

  element.querySelectorAll('*').forEach((child) => {
    translateAttributes(child);
  });
};

const restoreFrench = () => {
  translatedTexts.forEach((node) => {
    const original = textOriginals.get(node);
    if (node.isConnected && original !== undefined) {
      node.nodeValue = original;
    }
  });
  translatedTexts.clear();

  translatedElements.forEach((element) => {
    const originals = attributeOriginals.get(element);
    if (!originals) return;
    originals.forEach((value, attribute) => {
      element.setAttribute(attribute, value);
    });
  });
  translatedElements.clear();
};

/**
 * Traduit le rendu côté client en anglais sans dupliquer les pages.
 * Les clés du dictionnaire sont les textes FR extraits du site.
 */
export const useEnglishDomTranslation = (enabled: boolean, routeKey: string) => {
  useLayoutEffect(() => {
    if (!enabled) {
      restoreFrench();
      return;
    }

    translateSubtree(document.body);

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'characterData') {
          translateTextNode(mutation.target as Text);
          return;
        }

        if (mutation.type === 'attributes') {
          translateAttributes(mutation.target as Element);
          return;
        }

        mutation.addedNodes.forEach((node) => translateSubtree(node));
      });
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRIBUTES],
    });

    return () => {
      observer.disconnect();
      restoreFrench();
    };
  }, [enabled, routeKey]);
};
