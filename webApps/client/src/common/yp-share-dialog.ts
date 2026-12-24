import { html } from 'lit';
import { property, customElement } from 'lit/decorators.js';

import { YpBaseElement } from './yp-base-element.js';
import 'share-menu/share-menu.js';
import type { ShareMenu } from 'share-menu/share-menu.js';
import 'share-menu/targets/facebook.js';
import 'share-menu/targets/email.js';
import 'share-menu/targets/whatsapp.js';
import 'share-menu/targets/linkedin.js';



@customElement('yp-share-dialog')
export class YpShareDialog extends YpBaseElement {
  @property({ type: Object })
  haveSharedContentCallback: Function | undefined;

  @property({ type: String })
  url: string | undefined;

  @property({ type: String })
  image: string | undefined;
  @property({ type: String })
  label: string | undefined;

  override render() {
    return html`
      <share-menu
        class="shareIcon"
        id="shareButton"
        @close="${this.haveSharedContentCallback}"
        .title="${this.label || ''}"
        .url="${this.url || ''}"
        .image="${this.image || ''}"
      >
        <share-target-email></share-target-email>
        <share-target-facebook></share-target-facebook>
        <share-target-twitter></share-target-twitter>
        <share-target-whatsapp></share-target-whatsapp>
        <share-target-linkedin></share-target-linkedin>
      </share-menu>
    `;
  }

  // When someone presses share on an idea, their browser's share menu opens. If it can't, they get the share-menu package's panel instead. Pressing Copy in that panel didn't copy the idea's title and link, because the package decides what to copy before we pass them in. So we copy them here.
  override firstUpdated() {
    const shareMenu = this.$$('#shareButton') as ShareMenu;
    shareMenu.shadowRoot?.querySelector('#clipboard')?.addEventListener(
      'click',
      async (event: Event) => {
        event.stopImmediatePropagation();
        await navigator.clipboard.writeText(`${this.label}\n${this.url}`);
        shareMenu.opened = false;
      },
      { capture: true }
    );
  }

  async open(url: string, label: string, image: string, haveSharedContentCallback: Function) {
    this.url = url;
    this.label = label;
    this.haveSharedContentCallback = haveSharedContentCallback;
    this.image = image;

    this.requestUpdate();

    await this.updateComplete;

    const shareMenu = this.$$('#shareButton') as ShareMenu;
    // share-menu shows a broken picture icon when there's no image
    shareMenu.shadowRoot
      ?.querySelector('#clipboard-image-preview')
      ?.toggleAttribute('hidden', !image);
    shareMenu.share();
  }
}
