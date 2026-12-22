import { html, fixture, expect, aTimeout } from '@open-wc/testing';

import { YpSnackbar } from '../yp-snackbar.js';
import '../yp-snackbar.js';
import { YpTestHelpers } from '../../common/test/setup-app.js';

describe('YpSnackbar', () => {
  let element: YpSnackbar;
  let fetchMock: any;

  before(async () => {
    fetchMock = YpTestHelpers.getFetchMock();
    await YpTestHelpers.setupApp();
  });

  beforeEach(async () => {
    element = await fixture(html`
      <yp-snackbar></yp-snackbar>
    `);

    await aTimeout(100);
  });

  it('gives screen readers the message while open, and clears it on close', async () => {
    const announcer = element.shadowRoot!.querySelector('.announcer')!;
    // 0 stops the pop-up closing by itself in the middle of the test
    element.timeoutMs = 0;

    element.labelText = 'You have used 1 of 1 votes';
    element.open = true;
    await element.updateComplete;
    expect(announcer.textContent).to.equal('You have used 1 of 1 votes');

    element.closeSnackbar();
    await element.updateComplete;
    expect(announcer.textContent).to.equal('');
  });

  it.skip('renders the component', async () => {
    expect(element).to.exist;
    expect(element.shadowRoot).to.exist;
  });

  it.skip('passes the a11y audit', async () => {
    await expect(element).shadowDom.to.be.accessible();
  });

  // TODO: Add targeted behavior tests for:
  // - showSnackbar()
  // - closeSnackbar()

  // TODO (https://trello.com/c/ZTJRjN1u):
  // The generated 'renders the component' and 'passes the a11y audit'
  // tests (from 5fcdcbf) are skipped because most generated tests fail: they
  // render the component without the data it needs. Either give the
  // component realistic fixture data and re-enable them, or delete them.
});
