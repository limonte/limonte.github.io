class MySkill extends HTMLElement {
  name = '';
  level = 0;
  inactive = false;
  href: string | null = null;

  connectedCallback() {
    this.name = this.getAttribute('name') ?? '';
    const parsedLevel = parseInt(this.getAttribute('level') || '0', 10);
    this.level = Number.isNaN(parsedLevel) ? 0 : Math.max(0, Math.min(19, parsedLevel));
    this.inactive = this.hasAttribute('inactive');
    this.href = this.getAttribute('href');

    this.innerHTML = `
      <span>
        ${this.#renderLevel()}
        ${this.#renderName()}
      </span>
    `;
  }

  #renderName() {
    return this.href
      ? `<a href="${this.href}" target="_blank" rel="noopener noreferrer">${this.name}</a>`
      : `<i>${this.name}</i>`;
  }

  #renderLevel() {
    if (this.level) {
      return `
        <pre>[
          ${'='.repeat(this.level)}
          ${this.inactive ? '&nbsp;' : '<i>=</i>'}
          ${'&nbsp;'.repeat(19 - this.level)}
        ]</pre>
      `.replace(/\s/g, '');
    }
    return '';
  }
}
window.customElements.define('my-skill', MySkill);
