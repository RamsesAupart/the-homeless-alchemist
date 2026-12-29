/* Canonical section model for The Alchemist's Home.
 * Pure, dependency-free adapter. Legacy payloads are retained verbatim so
 * consumers can migrate incrementally without dropping unknown fields.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlchemistSectionModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = 1;
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const clone = value => {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
  };
  const firstDefined = (...values) => values.find(value => value !== undefined && value !== null);
  const numberOr = (value, fallback) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  };

  function normalizeElement(raw, sectionId, index, source) {
    const item = isObject(raw) ? clone(raw) : {};
    const style = isObject(item.style) ? item.style : {};
    const geometrySource = isObject(item.geometry) ? item.geometry : {};
    const id = String(firstDefined(item.id, sectionId + '-' + source + '-' + index));
    const type = String(firstDefined(item.type, source === 'layout' ? 'text' : 'text'));
    const known = new Set([
      'id', 'type', 'name', 'geometry', 'x', 'y', 'width', 'height', 'w', 'h',
      'zIndex', 'z', 'rotation', 'visible', 'locked', 'style', 'props',
      'content', 'text', 'src', 'image', 'url', 'binding', 'bindingField',
      'contentBinding', 'isBackground'
    ]);
    const props = isObject(item.props) ? clone(item.props) : {};
    Object.keys(item).forEach(key => {
      if (!known.has(key)) props[key] = clone(item[key]);
    });
    ['name', 'content', 'text', 'src', 'image', 'url', 'background', 'backgroundColor',
      'backgroundImage', 'backgroundSize', 'backgroundPosition', 'color', 'fontFamily',
      'fontSize', 'fontWeight', 'fontStyle', 'textDecoration', 'lineHeight', 'textAlign', 'opacity', 'border', 'radius', 'link',
      'alt', 'fit', 'objectFit', 'isBackground'].forEach(key => {
      if (item[key] !== undefined && props[key] === undefined) props[key] = clone(item[key]);
    });
    if (props.content === undefined && item.text !== undefined) props.content = clone(item.text);
    if (props.src === undefined) props.src = clone(firstDefined(item.image, item.url, ''));
    if (props.fontFamily === undefined && style.fontFamily !== undefined) props.fontFamily = clone(style.fontFamily);
    if (props.fontSize === undefined && style.fontSize !== undefined) props.fontSize = clone(style.fontSize);

    return {
      id,
      type,
      geometry: {
        x: numberOr(firstDefined(geometrySource.x, item.x), 0),
        y: numberOr(firstDefined(geometrySource.y, item.y), 0),
        width: numberOr(firstDefined(geometrySource.width, geometrySource.w, item.width, item.w), 0),
        height: numberOr(firstDefined(geometrySource.height, geometrySource.h, item.height, item.h), 0),
        zIndex: numberOr(firstDefined(geometrySource.zIndex, geometrySource.z, item.zIndex, item.z), index + 1),
        rotation: numberOr(firstDefined(geometrySource.rotation, item.rotation), 0)
      },
      props,
      visible: item.visible !== false,
      locked: item.locked === true,
      bindings: {
        value: clone(item.binding),
        valueField: clone(item.bindingField),
        content: clone(item.contentBinding)
      },
      legacy: clone(item)
    };
  }

  function elementsFromLayout(layout, sectionId) {
    if (!isObject(layout)) return [];
    return Object.entries(layout).map(([key, value], index) => {
      const item = isObject(value) ? clone(value) : {};
      item.id = firstDefined(item.id, sectionId + '-' + key + '-' + index);
      item.name = firstDefined(item.name, key);
      item.type = firstDefined(item.type, 'text');
      item.content = firstDefined(item.content, item.text, '');
      item.src = firstDefined(item.src, item.image, item.url, '');
      return { item, key };
    }).map(entry => normalizeElement(entry.item, sectionId, 0, 'layout'));
  }

  function elementsFromBlocks(blocks, sectionId) {
    if (!Array.isArray(blocks)) return [];
    return blocks.map((block, index) => {
      const item = isObject(block) ? clone(block) : {};
      item.id = firstDefined(item.id, sectionId + '-block-' + index);
      item.name = firstDefined(item.name, item.type || 'Bloque ' + (index + 1));
      item.content = firstDefined(item.content, item.text, '');
      item.src = firstDefined(item.src, item.image, item.url, '');
      return normalizeElement(item, sectionId, index, 'blocks');
    });
  }

  function fromLegacySection(sectionId, input, options) {
    const raw = isObject(input) ? clone(input) : {};
    const id = String(firstDefined(raw.id, sectionId));
    let source = 'elements';
    let elements;
    if (Array.isArray(raw.elements) && raw.elements.length) {
      elements = raw.elements.map((item, index) => normalizeElement(item, id, index, 'elements'));
    } else if (isObject(raw.layout) && Object.keys(raw.layout).length) {
      source = 'layout';
      elements = elementsFromLayout(raw.layout, id);
    } else if (Array.isArray(raw.blocks) && raw.blocks.length) {
      source = 'blocks';
      elements = elementsFromBlocks(raw.blocks, id);
    } else {
      elements = [];
    }

    const presetHeight = options && numberOr(options.height, 0);
    return {
      schemaVersion: VERSION,
      id,
      height: numberOr(raw.height, presetHeight || 540),
      elements,
      meta: {
        title: clone(raw.title),
        preset: clone(firstDefined(raw.preset, raw.template, options && options.preset)),
        source
      },
      legacy: raw
    };
  }

  function fromContent(content) {
    const data = isObject(content) ? content : {};
    const legacySections = isObject(data.sectionEditors) ? data.sectionEditors : {};
    const sections = {};
    Object.keys(legacySections).forEach(id => {
      sections[id] = fromLegacySection(id, legacySections[id]);
    });
    (Array.isArray(data.customSections) ? data.customSections : []).forEach((item, index) => {
      if (!isObject(item)) return;
      const id = 'custom-' + String(firstDefined(item.id, index));
      if (!sections[id]) sections[id] = fromLegacySection(id, firstDefined(item.editor, item), {
        preset: firstDefined(item.preset, item.template)
      });
    });
    return { schemaVersion: VERSION, sections, legacyContent: clone(data) };
  }

  function toLegacyElement(element) {
    const item = isObject(element) ? element : {};
    const legacy = isObject(item.legacy) ? clone(item.legacy) : {};
    const props = isObject(item.props) ? clone(item.props) : {};
    const geometry = isObject(item.geometry) ? item.geometry : {};
    const bindings = isObject(item.bindings) ? item.bindings : {};
    const output = Object.assign({}, legacy, props, {
      id: item.id,
      type: item.type,
      x: numberOr(geometry.x, 0),
      y: numberOr(geometry.y, 0),
      width: numberOr(geometry.width, 0),
      height: numberOr(geometry.height, 0),
      zIndex: numberOr(geometry.zIndex, 1),
      rotation: numberOr(geometry.rotation, 0),
      visible: item.visible !== false,
      locked: item.locked === true
    });
    if (bindings.value !== undefined) output.binding = clone(bindings.value);
    if (bindings.valueField !== undefined) output.bindingField = clone(bindings.valueField);
    if (bindings.content !== undefined) output.contentBinding = clone(bindings.content);
    return output;
  }

  function toLegacySection(section, options) {
    const model = isObject(section) ? section : {};
    const legacy = isObject(model.legacy) ? clone(model.legacy) : {};
    const output = Object.assign({}, legacy, {
      id: model.id || legacy.id,
      height: numberOr(model.height, numberOr(legacy.height, 540)),
      elements: (Array.isArray(model.elements) ? model.elements : []).map(toLegacyElement)
    });
    // Keep the old collections untouched for old public/admin consumers.
    if (options && options.removeLegacyCollections === true) {
      delete output.blocks;
      delete output.layout;
    }
    return output;
  }

  function toCanvasElement(element) {
    const item = toLegacyElement(element);
    const props = isObject(element && element.props) ? element.props : {};
    item.content = firstDefined(item.content, props.text, '');
    item.src = firstDefined(item.src, props.image, props.url, '');
    return item;
  }

  return {
    version: VERSION,
    fromLegacySection,
    fromContent,
    toLegacySection,
    toLegacyElement,
    toCanvasElement
  };
});
