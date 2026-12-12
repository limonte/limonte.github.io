class MySkill extends HTMLElement {
  name = '';
  href: string | null = null;

  connectedCallback() {
    this.name = this.getAttribute('name') ?? '';
    this.href = this.getAttribute('href');

    this.innerHTML = `<span>${this.#renderName()}</span>`;
  }

  #renderName() {
    return this.href
      ? `<a href="${this.href}" target="_blank" rel="noopener noreferrer">${this.name}</a>`
      : `<i>${this.name}</i>`;
  }
}
window.customElements.define('my-skill', MySkill);
