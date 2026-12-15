(() => {
  'use strict';
  const connectors = /(?<![\p{L}\p{N}-])(а|и|но|да|или|либо|что|как|когда|чтобы|чтоб|пока|если|хотя|ведь|зато|будто|в|во|к|ко|на|по|о|об|обо|от|ото|до|за|из|из-за|из-под|у|с|со|без|для|под|подо|над|про|при|через|перед|между|после|передо|безо|не|ни)(?:[ \t]+|\n(?!\n))/giu;
  const skip = 'script,style,textarea,input,pre,code,svg,[contenteditable],.ed-message-user';
  function bind(node) {
    if (!/[а-яё]/i.test(node.data) || !node.parentElement || node.parentElement.closest(skip)) return;
    const text = node.data.replace(connectors, '$1\u00a0');
    if (text !== node.data) node.data = text;
  }
  function visit(root) {
    if (root.nodeType === Node.TEXT_NODE) return bind(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.matches(skip)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) bind(walker.currentNode);
  }
  // Format new dialog, lesson and team copy before paint without rescanning the page.
  visit(document.body);
  new MutationObserver(records => {
    for (const change of records) {
      if (change.type === 'characterData') bind(change.target);
      else change.addedNodes.forEach(visit);
    }
  }).observe(document.body, {subtree:true, childList:true, characterData:true});
})();
