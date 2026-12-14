const diagram = './assets/diagrams/longitudeone-spatial-ecosystem.svg';

export default function remarkEcosystemDiagram() {
  return (tree) => {
    const index = tree.children.findIndex((node) =>
      node.type === 'paragraph' && node.children.length === 1
      && node.children[0].type === 'image' && node.children[0].url === diagram);
    if (index === -1) return;

    const [image, links] = tree.children.slice(index, index + 2);
    if (links?.type !== 'list' || links.ordered || links.children.length !== 10
      || links.children.some(({ children }) => children.length !== 1
        || children[0].type !== 'paragraph' || children[0].children.length !== 1
        || children[0].children[0].type !== 'link')) {
      throw new Error('The library ecosystem diagram must be followed by its ten roadmap links.');
    }

    tree.children.splice(index, 2, {
      type: 'ecosystemDiagram',
      data: { hName: 'div', hProperties: { className: ['ecosystem-diagram-frame'] } },
      children: [{
        type: 'ecosystemDiagram',
        data: { hName: 'div', hProperties: { className: ['ecosystem-diagram'] } },
        children: [image, links],
      }],
    });
  };
}
