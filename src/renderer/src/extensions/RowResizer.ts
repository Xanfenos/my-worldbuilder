import { Extension } from '@tiptap/core';

export const RowResizer = Extension.create({
  name: 'rowResizer',

  addGlobalAttributes() {
    return [
      {
        types: ['tableRow'],
        attributes: {
          height: {
            default: null,
            parseHTML: element => element.style.height,
            renderHTML: attributes => {
              if (!attributes.height) return {};
              return { style: `height: ${attributes.height}` };
            },
          },
        },
      },
    ];
  },
});