import { html, fixture, expect, aTimeout } from '@open-wc/testing';

import { YpPostListItem } from '../yp-post-list-item.js';
import '../yp-post-list-item.js';
import { YpTestHelpers } from '../../common/test/setup-app.js';

describe('YpPostListItem', () => {
  let element: YpPostListItem;
  let fetchMock: any;

  before(async () => {
    fetchMock = YpTestHelpers.getFetchMock();
    await YpTestHelpers.setupApp();
  });

  beforeEach(async () => {
    element = await fixture(html`
      <yp-post-list-item
        .post="${YpTestHelpers.getPost()}"
      ></yp-post-list-item>
    `);

    await aTimeout(100);
  });

  it('renders the component', async () => {
    expect(element).to.exist;
    expect(element.shadowRoot).to.exist;
  });

  it('passes the a11y audit', async () => {
    await expect(element).shadowDom.to.be.accessible();
  });

  it("shows the group's default picture when the idea has none", async () => {
    const post = YpTestHelpers.getPost();
    post.Group.configuration.uploadedDefaultPostImageId = 7;
    element.post = post;
    await element.updateComplete;

    expect(element.shadowRoot!.querySelector('yp-post-cover-media')).to.exist;
    expect(element.shadowRoot!.querySelector('.placeholder')).to.not.exist;
  });

  // TODO: Add targeted behavior tests for:
  // - renderDescription()
  // - renderTags()
  // - renderShare()
  // - renderDebate()
  // - renderActions()
});
